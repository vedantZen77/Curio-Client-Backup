module Zen.Slots {

    /**
     * A SymbolMatrix modifier which allows for replacing a symbol at a particular cell or cells.
     */
    export class SymbolMatrixDynamicSymbolSizeUpdateSymbolModifier extends SymbolMatrixUpdateSymbolModifier {

        /**
         * A mapping of symbol group sizes (in number of symbols) to the animation state to apply when symbols are inserted into a group of that size.
         */
        protected _animationStatesByGroupSize: Zen.Dictionary<string>;

        /**
         * The calculator which provides information about dynamic symbol sizes based on the current spin result.
         */
        protected _dynamicSymbolSizeCalculator: Zen.Slots.SymbolMatrixDynamicSymbolSizeGridCalculator;

        /**
         * Initializes this modifier.
         * @param matrix The matrix this modifier will operate on.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
                SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
                SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID,
            );
        }

        /**
         * Applies factory product params.
         * @param params The configured parameters to apply to this modifier.
         */
        public applyParams( params: any ): void {
            super.applyParams( params );
            this._animationStatesByGroupSize = params.animationStatesByGroupSize;
        }

        /**
         * Replaces symbols at the passed cells.
         * @param params The parameters describing the symbols to replace.
         */
        protected replaceSymbol( params: ISymbolMatrixUpdateSymbolModifierParams ): void {
            super.replaceSymbol( params );

            const heightByGroup = this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup();
            for ( const cell of params.cells ) {
                const cellPosition = this._matrix.defaultProjector.unproject3d( cell.index );
                const cellGroupHeight = heightByGroup[cellPosition.x];
                cell.getSymbol().setAnimationState( this._animationStatesByGroupSize[String( cellGroupHeight )] );
            }
        }
    }
}
