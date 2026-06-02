module Game {
  /**
   * Sets reel targets for the symbol matrix.
   */
  export class SetReelTargetsWithUltimateMaxwaysCheckAction extends Zen.BaseAction {
    private _matrixName: string;
    private _symbolList: string[];

    /**
     * Creates a new SetReelTargetsWithUltimateMaxwaysCheckAction.
     * @param matrixName The name of the matrix associated with this action.
     * @param symbolList (Optional) The symbol list to draw targets from.
     */
    public constructor(matrixName: string, symbolList?: string[]) {
      super();
      this._matrixName = matrixName;
      this._symbolList = symbolList;
    }

    /**
     * Unloads resources held by this action.
     */
    public destroy(): void {
      this._symbolList = undefined;
      super.destroy();
    }

    /**
     * Executes this action - sets reel targets immediately.
     */
    public execute(): void {
      this.setReelTargets();
    }

    /**
     * Sets the reel targets on the symbol matrix.
     */
    private setReelTargets(): void {
      const matrix = Zen.Slots.SymbolMatrix.getInstance(this._matrixName);

      // Get the spin result
      const spinResult: Zen.Slots.ISpinResult =
        Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
          Zen.Slots.SlotData.SPIN_RESULT
        );

      // Get the named matrix and call the update target operation.
      matrix.operate(Zen.Slots.SymbolMatrixOperations.UPDATE_REEL_TARGETS, {
        reelStops: spinResult.reelState.reelStops,
        symbolList: this._symbolList ?? spinResult.reelState.symbolList,
      });

      this.complete();
    }
  }
}
