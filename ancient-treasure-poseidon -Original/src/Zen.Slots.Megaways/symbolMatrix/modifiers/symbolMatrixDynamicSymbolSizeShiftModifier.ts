module Zen.Slots {

    /**
     * A SymbolMatrix modifier which provides visual "shift" operations for matrices with dynamic symbol sizes.
     * 
     * For example, when shifting down, the bottom-most symbol will move to the top, and all cell symbol
     * references are moved down, keeping references in sync.
     */
    export class SymbolMatrixDynamicSymbolSizeShiftModifier extends SymbolMatrixShiftModifier {

        /**
         * An additional offset to add to the position of a symbol when it is shifted to the top of the vis area.
         */
        protected _additionalOffsetForShiftedSymbols: Vector3 = Vector3.zero;

        /**
         * The calculator which provides information about dynamic symbol sizes based on the current spin result.
         */
        protected _dynamicSymbolSizeCalculator: SymbolMatrixDynamicSymbolSizeGridCalculator;

        /**
         * Initializes this modifier.
         * @param matrix The matrix which this modifier should operate against.
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
                SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
                SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID,
            );
        }

        /**
         *
         * Applies factory product params.
         * @param params The parameters to populate from.
         */
        public applyParams( params: any ): void {
            super.applyParams( params );
            this._additionalOffsetForShiftedSymbols.populateFromJson( params.additionalOffsetForShiftedSymbols ?? {} );
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_SHIFT;
        }

        /**
         * Returns the configured additional offset to apply to symbols on shift.
         */
        public get additionalOffsetForShiftedSymbols(): Vector3 {
            return this._additionalOffsetForShiftedSymbols.clone();
        }

        /**
         * Performs a shift downwards.
         * @param params The parameters describing the shift which should occur.
         */
        protected shiftDown( params: ISymbolMatrixShiftOperationParams ): void {
            const m = this._matrix;
            const symbolHeight = this._dynamicSymbolSizeCalculator.getHeightOfSymbolsInGroupByIndex( params.index );
            const numberOfSymbolsInGroup = this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup()[params.index];

            // Derive range indices
            const topRowIndex: number = params.index * m.paddedSize.y;
            const bottomRowIndex: number = topRowIndex + ( m.paddedSize.y - 1 );

            // Get top-most row
            const topRowCell: ISymbolMatrixCell = m.getCellAt( topRowIndex, true );
            const topRowSymbol: IDisplaySymbol = topRowCell.getSymbol();

            // Get bottom-most row
            const bottomRowCell: ISymbolMatrixCell = m.getCellAt( bottomRowIndex, true );
            const bottomRowSymbol: IDisplaySymbol = bottomRowCell.getSymbol();

            // Shift all but bottom-most row
            for ( let y = m.paddedSize.y - 1; y >= 1; y-- ) {
                const currentRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y, true );
                const aboveRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y - 1, true );
                currentRow.setSymbol( aboveRow.getSymbol() );
            }

            // Move bottom row's symbol to top
            bottomRowSymbol.transform.position.y = topRowSymbol.transform.position.y - symbolHeight;
            topRowCell.setSymbol( bottomRowSymbol );

            // Apply additional offset if configured.
            bottomRowSymbol.transform.position.add( this._additionalOffsetForShiftedSymbols );
        }
    }
}
