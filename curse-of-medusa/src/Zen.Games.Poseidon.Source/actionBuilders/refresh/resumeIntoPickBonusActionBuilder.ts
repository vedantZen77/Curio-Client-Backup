/// <reference path="../../enums/gameStates.ts" />

module Game {
  export class ResumeIntoPickBonusActionBuilder extends Zen.BaseActionBuilder {
    protected buildOnConditionsPass(): void {
      const gameState: string = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;

      this.handleFeatureStart(gameState);
      this.disableConsoleAndUpdateFreeGames();
      this.updateJackpotAndHotness();
      this.startPickBonusFeature();
      this.initializeFreeGamesAndMarkGameReady();
      this.updateConsoleUI();
      this.activateBonusAndListen();
    }

    private handleFeatureStart(gameState: string): void {
      if (
        gameState === GameStates.BONUS_STARTED_FREE_SPINS ||
        gameState === GameStates.BONUS_ACTIVE_FREE_SPINS
      ) {
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
            GameFeature.FREE_SPINS
          )
        );
      }
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
          GameFeature.PICK_BONUS
        )
      );
    }

    private disableConsoleAndUpdateFreeGames(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS,
          undefined,
          true
        )
      );
      this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
    }

    private updateJackpotAndHotness(): void {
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
    }

    private startPickBonusFeature(): void {
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.PICK_BONUS
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Transition.Operations.DO_REFRESH_TO_PICK_BONUS,
          true,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.PickBonus.PickBonusMessage.BONUS_START,
          true,
          true
        )
      );
    }

    private initializeFreeGamesAndMarkGameReady(): void {
      this.put(new Zen.Slots.FreeGamesRefreshAction());
      this.put(new Zen.Slots.GameReadyAction(0.1));
      this.put(
        new Zen.MessagePostAction(Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER)
      );
    }

    private updateConsoleUI(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS
        )
      );
    }

    private activateBonusAndListen(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessageListenAction(
          Zen.PickBonus.PickBonusMessage.ON_BONUS_COMPLETE
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Transition.Operations.DO_FINISH_PICK_BONUS_ROUND
        )
      );
    }
  }

  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_STARTED_BASE_GAME] =
    ResumeIntoPickBonusActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_STARTED_FREE_SPINS] =
    ResumeIntoPickBonusActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_ACTIVE] =
    ResumeIntoPickBonusActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_ACTIVE_FREE_SPINS] =
    ResumeIntoPickBonusActionBuilder;
}
