module Zen.Slots {

    /**
     * Sets the reel targets on the symbol matrix with the passed name.
     * NOTICE: Must be called at the end of the round to prepare to stop the reels.
     */
    export class SetReelTargetsAction extends BaseAction {

        private _symbolList: string[];

        /** 
         * The name of the matrix associated with this action. 
         */
        private _matrixName: string;

        /**
         * Creates a new SetReelTargetsAction.
         * @param matrixName The name of the matrix associated with this action.
         * @param symbolList (Optional) The symbol list to draw targets from. Defaults to the one in the spin result's reel state.
         */
        public constructor( matrixName: string, symbolList?: string[] ) {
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
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const matrix = SymbolMatrix.getInstance( this._matrixName );

            // Get the spin result
            const spinResult: ISpinResult = Zen.DataManager.getValue<ISpinResult>( SlotData.SPIN_RESULT );

            // Get the named matrix and call the update target operation.
            matrix.operate( SymbolMatrixOperations.UPDATE_REEL_TARGETS, {
                reelStops: spinResult.reelState.reelStops,
                symbolList: ( this._symbolList ?? spinResult.reelState.symbolList )
            } );
            // console.log("setReelTargetsAction", spinResult.reelState.reelStops, this._symbolList);

            this.complete();
        }
    }
}
