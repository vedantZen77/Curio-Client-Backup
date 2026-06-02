module Game {
  /**
   * Action to store the current Free Games offer in the game data container
   * at the moment this action is executed.
   *
   * This is typically used to capture a reference to the initial state of
   * the Free Games offer (e.g., at the beginning of a bonus round),
   * which may later be used for comparison, tracking, or UI purposes.
   */
  export class StoreInitialFreeGamesOfferAction extends Zen.BaseAction {
    /**
     * Constructs a new instance of the StoreInitialFreeGamesOfferAction.
     * No parameters are required for this action.
     */
    public constructor() {
      super();
    }

    /**
     * Executes the action.
     *
     * - Retrieves the current free games offer using FreeGamesUtilities.
     * - Stores this offer object into the game data container under the
     *   INITIAL_FREE_GAMES_OFFER key in General.Data.
     * - Completes the action immediately afterward.
     */
    public execute(): void {
      const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();

      // Save the current offer into the shared data container for future reference
      Zen.DataManager.setValue(
        General.Data.INITIAL_FREE_GAMES_OFFER,
        currentOffer
      );

      // Action is done immediately after saving
      this.complete();
    }
  }
}
