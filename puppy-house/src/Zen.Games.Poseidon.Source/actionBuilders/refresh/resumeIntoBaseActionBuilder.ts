/// <reference path="../../enums/gameStates.ts" />

module Game {
  export class ResumeIntoBaseActionBuilder extends Zen.BaseActionBuilder {
    protected buildOnConditionsPass(): void {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      this.put(
        new Zen.MessagePostAction(
          Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
          { context: { ignoreFreeSpinsState: true } },
          true
        )
      );
      this.put(new Zen.CallbackAction(GameUtilities.sortSymbols));
      this.put(new Zen.Slots.GameReadyAction(0.1));

      switch (gameState) {
        case GameStates.FREE_SPINS_COMPLETE:
          this.handleFreeSpinsComplete(spinResult);
          break;
        case GameStates.BONUS_COMPLETE_BASE_GAME:
          this.handleBonusCompleteBase();
          break;
        case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
          this.handleBonusCompleteAfterFreeSpins(spinResult);
          break;
        default:
          this.put(
            new Zen.SetDataAction(
              General.Data.CURRENT_FEATURE,
              GameFeature.BASE_GAME
            )
          );
          this.put(new HandleIntroScreenAction());
          break;
      }

      this.put(new Zen.Console.SpinButtonReadyForInputAction());
      this.put(new Zen.Slots.FreeGamesRefreshAction());
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );

      const allowedConsoleStates: string[] = Zen.DataManager.getValue<string[]>(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );
      this.put(
        new Zen.Console.EnableConsoleControlsAction(allowedConsoleStates)
      );
      // Force enable console controls to ensure buttons are interactive after refresh
      this.put(
        new Zen.MessagePostAction(Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS)
      );
      this.put(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, true)
      );
    }

    private handleFreeSpinsComplete(spinResult: Zen.Slots.ISpinResult): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_STARTED,
          GameFeature.FREE_SPINS,
          true
        )
      );
      this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
      this.put(new UpdateMultiplierAction());
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.FREE_SPINS
        )
      );
      this.postFreeSpinRefreshMessages(true);
      this.put(new TransitionToBaseAction(spinResult.totalWinAmount));
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.BASE_GAME
        )
      );
    }

    private handleBonusCompleteBase(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_STARTED,
          GameFeature.PICK_BONUS,
          true
        )
      );
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.PICK_BONUS
        )
      );
      this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
      this.put(new TransitionFromPickBonusAction());
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
          GameFeature.PICK_BONUS,
          true
        )
      );
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.BASE_GAME
        )
      );
    }

    private handleBonusCompleteAfterFreeSpins(
      spinResult: Zen.Slots.ISpinResult
    ): void {
      this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_STARTED,
          GameFeature.PICK_BONUS,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_STARTED,
          GameFeature.FREE_SPINS,
          true
        )
      );
      this.put(new UpdateMultiplierAction());
      this.postFreeSpinRefreshMessages(true);
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.PICK_BONUS
        )
      );
      this.put(new TransitionFromPickBonusAction());
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.FREE_SPINS
        )
      );
      this.put(new TransitionToBaseAction(spinResult.totalWinAmount));
    }

    private postFreeSpinRefreshMessages(payload: any): void {
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const refreshOperations =
        GameUtilities.resolveFreeSpinRefreshOperations(gameState);
      for (const operation of refreshOperations) {
        this.put(new Zen.MessagePostAction(operation, payload, true));
      }
    }
  }

  Zen.Slots.ActionBuilders.REFRESH[GameStates.BASE_GAME] =
    ResumeIntoBaseActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_BASE_GAME] =
    ResumeIntoBaseActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[
    GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME
  ] = ResumeIntoBaseActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_COMPLETE] =
    ResumeIntoBaseActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.SUPER_FREE_SPINS_COMPLETE] =
    ResumeIntoBaseActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.MAX_FREE_SPINS_COMPLETE] =
    ResumeIntoBaseActionBuilder;
}
