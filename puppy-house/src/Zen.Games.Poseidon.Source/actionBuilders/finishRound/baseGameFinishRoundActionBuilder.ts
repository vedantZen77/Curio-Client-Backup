/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * Action builder for handling the end of round logic in base game.
   */
  export class BaseGameFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Logic to be executed when a base game round finishes.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      const gameState: GameStates = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      const freeSpinCompletionStates: GameStates[] = [
        GameStates.FREE_SPINS_COMPLETE,
        GameStates.SUPER_FREE_SPINS_COMPLETE,
        GameStates.MAX_FREE_SPINS_COMPLETE,
      ];

      // Skip certain actions if we're transitioning from free spins complete,
      // as that transition is handled separately by the feature transition action.
      if (!Zen.ArrayUtilities.contains(freeSpinCompletionStates, gameState)) {
        // Update free games state and UI elements like rubbish bin.
        this.put(new Zen.Slots.FreeGamesAction());
      }

      const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();

      // Clear win presentation if a free game offer has just ended.
      if (currentOffer !== undefined && currentOffer.gamesRemaining === 0) {
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR,
            undefined,
            true
          )
        );
      }

      // If autoplay is active, apply hold time before the next spin.
      if (Zen.DataManager.getValue<boolean>(Zen.Slots.AutoPlayData.IS_ACTIVE)) {
        const holdTimeKey = this._roundContext.getSpinHoldTimeKey(
          GameStates.BASE_GAME
        );
        this.put(new ApplyGameTimingAction(holdTimeKey));
      }

      // Reactivate spin button and console UI after the round finishes.
      this.put(new Zen.Console.SpinButtonReadyForInputAction());

      const allowedStates: string[] = Zen.DataManager.getValue<string[]>(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );
      this.put(new Zen.Console.EnableConsoleControlsAction(allowedStates));

      // Trigger autoplay behavior if applicable.
      this.put(new Zen.Slots.AutoPlayAction(undefined, undefined));
    }
  }

  // Register the same handler for both base game and end of free spins.
  ActionBuilders.FINISH_ROUND[GameStates.BASE_GAME] =
    BaseGameFinishRoundActionBuilder;
  ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS_COMPLETE] =
    BaseGameFinishRoundActionBuilder;
  ActionBuilders.FINISH_ROUND[GameStates.SUPER_FREE_SPINS_COMPLETE] =
    BaseGameFinishRoundActionBuilder;
  ActionBuilders.FINISH_ROUND[GameStates.MAX_FREE_SPINS_COMPLETE] =
    BaseGameFinishRoundActionBuilder;
}
