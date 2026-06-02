module Game {
  /**
   * Syncs the active wild multipliers display with the latest values
   * received from the service tokens / in-game progress entries.
   */
  export class UpdateFreeSpinActiveMultipliersAction extends Zen.BaseAction {
    public execute(): void {
      const activeMultipliers =
        SetFreeSpinsSpinCountMeterAction.getActiveMultipliersFromToken();
      // Format as 2 values per line: "2X 3X\n4X 5X"
      const multiplierStrings = activeMultipliers.map(m => `${m}X`);
      const lines: string[] = [];
      for (let i = 0; i < multiplierStrings.length; i += 2) {
        lines.push(multiplierStrings.slice(i, i + 2).join(" "));
      }
      const activeMultiplierText = lines.join("\n");

      Zen.DataManager.setValue(
        Game.General.Data.FREESPIN_ACTIVE_MULTIPLIERS,
        activeMultipliers
      );

      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_ACTIVE_MULTIPLIERS, {
        text: activeMultiplierText,
      });

      this.complete();
    }
  }
}








