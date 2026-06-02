module Zen.Slots {

    /**
     * Sets all symbols on the given matrix to the symbols provided in the list.
     */
    export class SetSymbolMatrixSymbolsAction extends BaseAction {

        private _matrixName: string;
        private _symbolList: string[];
        private _usePadding: boolean;

        /**
         * 
         * @param matrixName The name of the matrix to execute this action against.
         * @param symbolList The list of symbol names to switch to - ordered by cell index.
         * @param usePadding Indicates if padding should be used. Default: false.
         */
        public constructor( matrixName: string, symbolList: string[], usePadding: boolean = false ) {
            super();
            this._matrixName = matrixName;
            this._symbolList = symbolList;
            this._usePadding = usePadding;
        }

        /**
         * Destroys this action.
         */
        public destroy(): void {
            if ( Zen.Utilities.exists( this._symbolList ) ) {
                this._symbolList.length = 0;
                this._symbolList = undefined;
            }
            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            let matrix = SymbolMatrix.getInstance( this._matrixName );

            // Set matrix symbols.
            let index = 0;
            const xMax = ( this._usePadding ? matrix.paddedSize.x : matrix.size.x );
            const yMax = ( this._usePadding ? matrix.paddedSize.y : matrix.size.y );

            for ( let x = 0; x < xMax; x++ ) {
                for ( let y = 0; y < yMax; y++ ) {

                    // Get cell and cell symbol
                    let cell = matrix.getCellAt2d( x, y, !this._usePadding );
                    let symbol = cell.getSymbol();

                    // Set symbol
                    let symbolName = this._symbolList[index];
                    symbol.swap( symbolName );

                    ++index;
                }
            }

            this.complete();
        }
    }
}