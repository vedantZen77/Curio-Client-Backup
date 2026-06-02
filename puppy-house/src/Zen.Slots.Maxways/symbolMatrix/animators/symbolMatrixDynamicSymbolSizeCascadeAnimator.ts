module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "cascade" animation mechanics on matrices with dynamic symbol sizes.
     */
    export class SymbolMatrixDynamicSymbolSizeCascadeAnimator extends SymbolMatrixCascadeAnimator {

        /**
         * The calculator which provides information about the dynamic symbol sizes based on the current spin result.
         */
        protected _dynamicSymbolSizeCalculator: Zen.Slots.SymbolMatrixDynamicSymbolSizeGridCalculator;

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
                SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
                SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID,
            );
        }

        /**
         * Returns the target location symbols should be tweened to when cascading into the specified cell.
         * @param cell The cell whose target location will be retrieved.
         */
        protected getTargetLocationForCell( cell: ISymbolMatrixCell ): Zen.Vector3 {
            const cellPosition = this._matrix.defaultProjector.unproject3d( cell.index, true );

            const targetLocation = cell.position.clone();
            targetLocation.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( cellPosition.x, cellPosition.y );
            return targetLocation;
        }
    }
}