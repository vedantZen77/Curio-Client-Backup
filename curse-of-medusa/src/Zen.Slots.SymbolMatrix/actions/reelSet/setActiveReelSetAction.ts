module Zen.Slots {

    /**
     * Sets the active reel set on the passed reel matrix.
     */
    export class SetActiveReelSetAction extends Zen.BaseAction {

        private _matrixName: string;
        private _reelSetName: string;

        /**
         * Constructs a new instance of this action.
         * @param matrixName The symbol matrix name
         * @param reelSetName (Optional) The active reel set to switch to. If not provided, will take from INITIAL_STATE.
         */
        public constructor( matrixName: string, reelSetName?: string ) {
            super();

            this._matrixName = matrixName;
            this._reelSetName = reelSetName;
        }

        /**
         * Destructor.
         */
        public destroy(): void {
            this._matrixName = undefined;
            this._reelSetName = undefined;

            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );

            // Get the reel state to populate the symbols with. This provides the stop positions and active reels.
            if ( this._reelSetName === undefined ) {
                let reelState = Zen.DataManager.getValue<Zen.Slots.IReelState>( Zen.Slots.SlotData.INITIAL_STATE );
                this._reelSetName = reelState.nextReelSet;
            }

            // Get model
            const reelSetModel = matrix.getModel<SymbolMatrixReelSetModel>( Zen.Slots.SymbolMatrixModelTypes.REELSET );

            // Set active reel set
            reelSetModel.setActiveReelSet( this._reelSetName, matrix.size.x );

            /* DEBUG_START */
            this.debugParams = this._reelSetName;
            /* DEBUG_END */

            this.complete();
        }
    }
}