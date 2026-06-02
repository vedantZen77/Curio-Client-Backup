module Zen.Slots {

    /**
     * A SymbolMatrix modifier which allows for replacing a symbol at a particular cell or cells.
     */
    export class SymbolMatrixUpdateSymbolModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {
        private _reelOffsets: SymbolMatrixReelOffsetsModel;
        private _reelSet: SymbolMatrixReelSetModel;

        /**
         * Creates a SymbolMatrixUpdateSymbolModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._reelOffsets = undefined;
            this._reelSet = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.UPDATE_SYMBOL;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Get models
            this._reelOffsets = this._matrix.getModel<SymbolMatrixReelOffsetsModel>( SymbolMatrixModelTypes.OFFSETS );
            this._reelSet = this._matrix.getModel<SymbolMatrixReelSetModel>( SymbolMatrixModelTypes.REELSET );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.REPLACE_SYMBOL, this.replaceSymbol.bind( this ) );
            this._matrix.addOperationListener( SymbolMatrixOperations.SET_RESULT_SYMBOLS, this.replaceSymbol.bind( this ) );

        }

        /**
         * Replaces symbols at the passed cells.
         * @param params The parameters describing the symbols to replace.
         */
        protected replaceSymbol( params: ISymbolMatrixUpdateSymbolModifierParams ): void {
            let cells: ISymbolMatrixCell[] = params.cells;
            let symbols: string[] = params.symbols;
            let targets: number[] = params.targets;
            let reelStripIndex: number = params.reelStripIndex;

            for ( let i = 0; i < cells.length; i++ ) {

                let symbolName;

                if ( symbols ) {
                    symbolName = symbols[i];
                } else if ( targets ) {
                    let offset = this._reelOffsets.getOffsetAt( i, targets[i] );
                    symbolName = this._reelSet.getSymbolAt( offset.x, offset.y );
                } else {
                    let offset = this._reelOffsets.getOffsetAt( reelStripIndex, i );
                    symbolName = this._reelSet.getSymbolAt( offset.x, offset.y );
                }

                // Swap the symbol over, make sure to clear meta data
                const symbol = cells[i].getSymbol();
                symbol.symbolMetaData = undefined;
                symbol.swap( symbolName );
                symbol.setAnimationState( params.animationStates?.[i] ?? SymbolAnimationStates.STATIC );
                symbol.addSymbolMetaData( params.symbolMetaData?.[i] );
            }
        }
    }
}
