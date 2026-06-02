/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {
  /**
   * Handler for completion of the pick bonus when returning to base game.
   */
  export class PickBonusCompleteToBaseGameFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {
    /**
     * Called when the build conditions are met. Executes the sequence of actions needed after
     * completing a pick bonus and transitioning to base game.
     */
    protected buildOnConditionsPass(): void {
      // Reset the pot collection count and set token animation state to the initial tier.
      // This is necessary to visually reset the jackpot tokens for the next round.
      this.put(
        new Zen.MessagePostAction(
          JackpotToken.Operations.DO_RESET_TOKEN_COUNT,
          undefined,
          true
        )
      );

      // Trigger transition animation or logic out of the pick bonus.
      this.put(new TransitionFromPickBonusAction());

      // Notify the game that the pick bonus feature has been completed.
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
          GameFeature.PICK_BONUS
        )
      );

      // Set the current feature to BASE_GAME since we're returning there.
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.BASE_GAME
        )
      );

      // Fetch state flags and offers to determine if we should delay for a Free Games dialog.
      const isRefresh = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_REFRESH
      );
      const currentFreeGameOffer =
        Zen.Slots.FreeGamesUtilities.getCurrentOffer();
      const nextFreeGameOffer = Zen.Slots.FreeGamesUtilities.getNextOffer();
      const playLaterSelected = Zen.DataManager.getValue<boolean>(
        Zen.Slots.FreeGamesDataKey.FREEGAMES_PLAY_LATER_SELECTED
      );

      /**
       * Add a delay if one of these conditions is met:
       * 1. A game refresh has occurred and an offer exists.
       * 2. Current offer exists but all games are completed (so completion dialog shows).
       * 3. No current offer but another offer is available and player didn't defer it.
       */
      if (
        (isRefresh && currentFreeGameOffer !== undefined) ||
        (currentFreeGameOffer && currentFreeGameOffer.gamesRemaining <= 0) ||
        (currentFreeGameOffer === undefined &&
          nextFreeGameOffer !== undefined &&
          !playLaterSelected)
      ) {
        this.put(new ApplyGameTimingAction("freeGameOfferCompleteDelay"));
      }

      // Update the console to reflect that Free Games are no longer active.
      this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));

      // Perform any follow-up logic needed for Free Games state transition.
      this.put(new Zen.Slots.FreeGamesAction());

      // End the game round with total winnings.
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP,
          this._roundContext.spinResult.totalWinAmount,
          true
        )
      );

      // Make sure the console UI (spin button, balance, etc.) is updated correctly.
      this.put(new UpdateConsoleStateAction());

      // Re-enable the spin button now that transition is complete and round has ended.
      this.put(new Zen.Console.SpinButtonReadyForInputAction());

      // Re-enable the console UI based on allowed game states (e.g., base game only).
      let allowedStates: string[] = Zen.DataManager.getValue<string[]>(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );
      this.put(new Zen.Console.EnableConsoleControlsAction(allowedStates));
    }
  }

  // Register this action builder for handling pick bonus completion when transitioning to base game.
  ActionBuilders.FINISH_BONUS[GameStates.BONUS_COMPLETE_BASE_GAME] =
    PickBonusCompleteToBaseGameFinishBonusActionBuilder;
}
