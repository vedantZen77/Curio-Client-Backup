module Zen.Slots {

    /**
     * Refreshes the symbols within the destructive buffer area. This is useful when you swap reelsets
     * and want the symbols outside of the vis area to be refreshed using the new reelset.
     */
    export class RefreshBufferSymbolsAction extends Zen.BaseAction {
        private _matrixName: string;
        private _updateResolutionBuffer: boolean;

        /**
         * Constructs a new instance of this action.
         * @param matrixName The symbol matrix name
         * @param updateResolutionBuffer If set to true, symbols within the non-destructive resolution buffer 
         * (resolution->visarea) will also be forcibly updated.
         */
        public constructor( matrixName: string, updateResolutionBuffer: boolean = false ) {
            super();

            this._matrixName = matrixName;
            this._updateResolutionBuffer = updateResolutionBuffer;
        }

        /**
         * Destructor.
         */
        public destroy(): void {
            this._matrixName = undefined;

            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );
            const symbolGrid = matrix.getModel<Zen.Slots.SymbolMatrixSymbolGridModel>( Zen.Slots.SymbolMatrixModelTypes.GRID );

            symbolGrid.refreshBufferSymbols( this._updateResolutionBuffer );

            this.complete();
        }
    }
}