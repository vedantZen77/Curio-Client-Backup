module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "insert" animation mechanics via physics on matrices with dynamic symbol sizes.
     */
    export class SymbolMatrixDynamicSymbolSizePhysicsInsertAnimator extends SymbolMatrixPhysicsInsertAnimator {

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
         * Returns the position at which this animator's symbol should start animating from.
         */
        protected getStartPosition(): Zen.Vector3 {
            const startPosition = this._attachedCells[0].position.clone();
            const cellPosition = this._matrix.defaultProjector.unproject3d( this._attachedCells[0].index );

            const offsetVector = new Zen.Vector3( this._config.startX ?? 0, this._config.startY ?? 0, this._config.startZ ?? 0 );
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
         * Returns the position which this animator's symbol should resolve after animating.
         */
        protected getEndPosition(): Zen.Vector3 {
            const cell = this._attachedCells[0];
            const cellPosition = this._matrix.defaultProjector.unproject3d( cell.index, true );

            const endPosition = cell.position.clone();
            endPosition.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( cellPosition.x, cellPosition.y );
            return endPosition;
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
