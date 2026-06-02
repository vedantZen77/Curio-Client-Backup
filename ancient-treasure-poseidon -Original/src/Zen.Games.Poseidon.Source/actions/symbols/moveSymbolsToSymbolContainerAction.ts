module Game {

    /**
     * Moves symbols at the passed indices in the specified matrix to a different container object.
     */
    export class MoveSymbolsToSymbolContainerAction extends Zen.BaseAction {

        private _matrixName: string;
        private _symbolIndices: number[];
        private _symbolContainer: string;

        /**
         * Creates a new MoveSymbolsToSymbolContainerAction instance.
         * @param matrixName The name of the symbol matrix to apply this action to.
         * @param symbolIndices The index of each symbol to be modified.
         * @param symbolContainer The symbol container to move the specified symbols to.
         */
        public constructor( matrixName: string, symbolIndices: number[], symbolContainer: string = matrixName ) {

            super();
            this._matrixName = matrixName;
            this._symbolIndices = symbolIndices;
            this._symbolContainer = symbolContainer;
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

                const symbol = matrix.getCellAt( index, false )?.getSymbol();
                if ( symbol ) {
                    matrix.moveSymbolToSymbolContainer( symbol, this._symbolContainer );
                }
            }

            this.complete();
        }
    }
}