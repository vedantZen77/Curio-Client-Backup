module Game {
  /**
   * Updates the Free Spins spin count meter display, showing how many spins
   * have been completed out of the total awarded spins.
   *
   * If the action is triggered at spin initiation (`onSpin = true`), the remaining
   * spin count is decremented before updating the meter.
   */
  export class SetFreeSpinsSpinCountMeterAction extends Zen.BaseAction {
    private _onSpin: boolean = false;

    /**
     * Constructs a new SetFreeSpinsSpinCountMeterAction.
     * @param onSpin If true, the spin is about to start, so we pre-decrement the remaining count.
     */
    public constructor(onSpin?: boolean) {
      super();
      this._onSpin = onSpin === true;
    }

    /**
     * Executes the action.
     * - Retrieves the total awarded and remaining free spins.
     * - Optionally decrements the remaining count (if spin is starting).
     * - Calculates and formats the display text: "X / Y"
     * - Sends a message to update the UI with the new spin count text.
     * - Completes the action.
     */
    public execute(): void {
      // Get the number of awarded free spins
      const fsAwarded = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_AWARDED,
        "FreeSpins"
      );

      // Get the number of remaining free spins
      let fsRemaining = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_REMAINING,
        "FreeSpins"
      );

      let fsText: string;

      // If either value is not a valid number, clear the display
      if (isNaN(fsRemaining) || isNaN(fsAwarded)) {
        fsText = "";
      } else {
        // If triggered on spin, reduce remaining count by 1 (but not below zero)
        if (this._onSpin && fsRemaining > 0) {
          fsRemaining--;
        }

        // Format display as "X / Y" where X = completed, Y = total
        const fsCompleted = fsAwarded - fsRemaining;
        fsText = `${fsCompleted} / ${fsAwarded}`;
      }

      // Send update message to UI to show the current spin count
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_SPIN_COUNT_METER, {
        text: fsText,
      });

      // Finish action
      this.complete();
    }
  }
}
