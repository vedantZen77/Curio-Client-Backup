/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Handles resuming into free spins states.
   */
  export class ResumeIntoFreeSpinsActionBuilder extends Zen.BaseActionBuilder {
    /**
     * Handles resuming into free spins states.
     */
    protected buildOnConditionsPass(): void {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;

      this.updateInitialStates(gameState);
      this.transitionToFreeSpins(spinResult, gameState);
      this.handlePostBonusCompletion(gameState);
      this.finalizeUI();
    }

    private updateInitialStates(gameState: string): void {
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
          Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
          GameFeature.FREE_SPINS
        )
      );

      if (gameState === GameStates.BONUS_COMPLETE_FREE_SPINS) {
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
            GameFeature.PICK_BONUS
          )
        );
      }
    }

    private transitionToFreeSpins(
      spinResult: Zen.Slots.ISpinResult,
      gameState: string
    ): void {
      this.put(
        new TransitionToFreeSpinsAction(
          spinResult.freeSpinsAwarded,
          0,
          true,
          spinResult.totalWinAmount,
          gameState === GameStates.BONUS_COMPLETE_FREE_SPINS
        )
      );

      this.put(new Zen.CallbackAction(GameUtilities.sortSymbols));
      this.put(
        new Zen.MessagePostAction(Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER)
      );
      this.put(new Zen.Slots.GameReadyAction(0.1));
    }

    private handlePostBonusCompletion(gameState: string): void {
      if (gameState === GameStates.BONUS_COMPLETE_FREE_SPINS) {
        this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
        this.put(new TransitionFromPickBonusAction());
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
            GameFeature.PICK_BONUS
          )
        );
      }
    }

    private finalizeUI(): void {
      this.put(
        new Zen.Console.SpinButtonReadyForInputAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );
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

      this.put(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, true)
      );
    }
  }

  // Register this builder once per game state.
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_STARTED] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
}
