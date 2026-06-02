module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "insert" animation mechanics via a tween for matrices whose symbol sizes
     * change dynamically between spins.
     */
    export class SymbolMatrixDynamicSymbolSizeInsertAnimator extends SymbolMatrixInsertAnimator {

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
         * Returns the position a symbol should start tweening from when inserted into the given cell.
         * @param cell The cell whose symbol is being inserted.
         */
        protected getStartPosition( cell: ISymbolMatrixCell ): Zen.Vector3 {
            const startPosition = cell.position.clone();
            const cellPosition = this._matrix.defaultProjector.unproject3d( cell.index );

            const offsetVector = new Zen.Vector3( 0, -1, 0 );
            offsetVector.y -= ( this.getIndexOfLowestInsertionCell() - cellPosition.y );

            startPosition.y = ( this.getCellSize().y * offsetVector.y );
            return startPosition;
        }

        /**
         * Returns the cell size to use for insert calculations.
         */
        protected getCellSize(): Zen.Vector3 {
            return this._dynamicSymbolSizeCalculator.getDynamicCellSize( this._attachedCells[0] );
        }

        /**
         * Returns a vector indicating the target location for symbols inserted into the specified cell.
         * @param cell The cell whose target location will be retrieved.
         */
        protected getTargetLocationForCell( cell: ISymbolMatrixCell ): Zen.Vector3 {
            const targetLocation = cell.position.clone();
            const cellLocation = this._matrix.defaultProjector.unproject3d( cell.index, true );

            targetLocation.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( cellLocation.x, cellLocation.y );
            return targetLocation;
        }

        /**
         * Gets the column position of the last cell which is receiving an insertion and is in the same reel as this animator's attached cell.
         */
        private getIndexOfLowestInsertionCell(): number {
            const myCellPosition = this._matrix.defaultProjector.unproject3d( this._attachedCells[0].index );
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            let lowestInsertionIndex = -1;
            for ( const insertionRow of cascadingModel.insertions[myCellPosition.x] ) {
                if ( insertionRow[0] > 0 ) {
                    ++lowestInsertionIndex;
                }
            }

            return lowestInsertionIndex;
        }
    }
}
