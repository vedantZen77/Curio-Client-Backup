module Game {
  /**
   * Action to update the Free Spins multiplier meter display.
   *
   * This forcibly syncs the multiplier text shown to the user based on
   * the current multiplier stored in the data manager.
   */
  export class UpdateMultiplierAction extends Zen.BaseAction {
    /**
     * Executes the action.
     *
     * - Retrieves the current multiplier from the shared game data.
     * - Formats it into a display string (e.g., "x2", "x5").
     * - Sends a message to the UI to update the multiplier text.
     * - Immediately completes the action.
     */
    public execute(): void {
      // Fetch the current multiplier value from game data
      const currentMultiplier = Zen.DataManager.getValue<number>(
        General.Data.CURRENT_MULTIPLIER
      );

      // Post a message to update the multiplier display text
      Zen.Message.postPriority(Multiplier.Operations.DO_SET_MULTIPLIER_TEXT, {
        text: `x${currentMultiplier}`,
        multiplierValue: currentMultiplier,
      });

      // Action completes immediately after update
      this.complete();
    }
  }
}
