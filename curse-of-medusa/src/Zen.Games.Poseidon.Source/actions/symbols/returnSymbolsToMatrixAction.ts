module Game {

    /**
     * Ensures the symbols at the given index in the given matrix are parented to the specified matrix.
     */
    export class ReturnSymbolsToMatrixAction extends Zen.BaseAction {

        private _matrixName: string;
        private _symbolIndices: number[];

        /**
         * Creates a new ReturnSymbolsToMatrixAction instance.
         * @param matrixName The name of the symbol matrix to apply this action to.
         * @param symbolIndices The index of each symbol to be modified.
         */
        public constructor( matrixName: string, symbolIndices: number[] ) {

            super();
            this._matrixName = matrixName;
            this._symbolIndices = symbolIndices;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this._symbolIndices = undefined;
            super.destroy();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );

            for ( const index of this._symbolIndices ) {
                if ( !Zen.Utilities.exists( index ) ) {
                    continue;
                }

                const symbol = matrix.getCellAt( index, false ).getSymbol();
                if ( symbol.getParent() !== matrix ) {
                    matrix.addChild( symbol );
                }
            }

            this.complete();
        }
    }
}