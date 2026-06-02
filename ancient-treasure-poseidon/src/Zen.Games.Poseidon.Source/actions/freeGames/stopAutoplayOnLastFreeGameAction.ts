module Game {
  /**
   * Action to stop autoplay when the last free game is about to be played.
   *
   * This handles an edge case where autoplay remains enabled even though
   * the Free Games offer is about to end (i.e., only one game is left),
   * and prevents improper behavior like the rubbish bin not showing up.
   */
  export class StopAutoplayOnLastFreeGameAction extends Zen.BaseAction {
    /**
     * Executes the action:
     * - Checks if autoplay is currently active.
     * - Gets the current free games offer.
     * - If a valid offer exists and has only one game remaining, autoplay is stopped.
     * - The action is completed regardless of whether autoplay was stopped or not.
     */
    public execute(): void {
      // Check if autoplay is currently running
      const isAutoplayActive = Zen.DataManager.getValue<boolean>(
        Zen.Slots.AutoPlayData.IS_ACTIVE
      );

      // Retrieve the current free games offer (if any)
      const currentFreeGameOffer =
        Zen.Slots.FreeGamesUtilities.getCurrentOffer();

      // Proceed only if:
      // 1. Autoplay is active
      // 2. A valid free games offer exists
      // 3. Only one free game is left
      if (
        isAutoplayActive &&
        Zen.Utilities.exists(currentFreeGameOffer) &&
        currentFreeGameOffer.gamesRemaining <= 1
      ) {
        // Stop autoplay to prepare for a new round (prevents UI bugs)
        Zen.Message.postPriority(Zen.Slots.AutoPlayMessage.STOP);
      }

      // Mark this action as complete
      this.complete();
    }
  }
}
