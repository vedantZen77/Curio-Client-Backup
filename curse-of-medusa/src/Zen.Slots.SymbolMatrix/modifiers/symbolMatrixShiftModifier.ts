module Zen.Slots {

    /**
     * A SymbolMatrix modifier which provides visual "shift" operations. For example,
     * when shifting down, the bottom-most symbol will move to the top, and all cell
     * symbol references are moved down, keeping references in sync.
     */
    export class SymbolMatrixShiftModifier extends BaseSymbolMatrixModifier implements ISymbolMatrixModifier {

        /**
         * Creates a SymbolMatrixShiftModifier instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix.removeOperationListener( SymbolMatrixOperations.SHIFT, this.shift.bind( this ) );

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModifierTypes.SHIFT;
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Add operation listeners
            this._matrix.addOperationListener( SymbolMatrixOperations.SHIFT, this.shift.bind( this ) );
        }

        /**
         * Performs a shift. The direction is detected by the passed input delta.
         * @param params The parameters describing the shift which should occur.
         */
        protected shift( params: ISymbolMatrixShiftOperationParams ): void {
            const index = params.index;
            const delta = params.delta;

            if ( delta.y > 0 ) {
                this.shiftDown( params );
            } else if ( delta.y < 0 ) {
                this.shiftUp( params );
            }

            if ( delta.x > 0 ) {
                this.shiftRight( params );
            } else if ( delta.x < 0 ) {
                this.shiftLeft( params );
            }
        }

        /**
         * Performs a shift downwards.
         * @param params The parameters describing the shift which should occur.
         */
        protected shiftDown( params: ISymbolMatrixShiftOperationParams ): void {
            let m = this._matrix;

            // Derive range indices
            let topRowIndex: number = params.index * m.paddedSize.y;
            let bottomRowIndex: number = topRowIndex + ( m.paddedSize.y - 1 );

            // Get top-most row
            let topRowCell: ISymbolMatrixCell = m.getCellAt( topRowIndex, true );

            // Get bottom-most row
            let bottomRowCell: ISymbolMatrixCell = m.getCellAt( bottomRowIndex, true );
            let bottomRowSymbol: IDisplaySymbol = bottomRowCell.getSymbol();

            // Shift all but bottom-most row
            for ( let y = m.paddedSize.y - 1; y >= 1; y-- ) {
                let currentRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y, true );
                let aboveRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y - 1, true );
                currentRow.setSymbol( aboveRow.getSymbol() );
            }

            // Move bottom row's symbol to top
            bottomRowSymbol.transform.position.y -= bottomRowCell.getBoundary().size.y + bottomRowCell.size.y;
            topRowCell.setSymbol( bottomRowSymbol );
        }

        /**
         * Performs a shift upwards.
         * @param params The parameters describing the shift which should occur.
         */
        protected shiftUp( params: ISymbolMatrixShiftOperationParams ): void {
            let m = this._matrix;

            // Derive range indices
            let topRowIndex: number = params.index * m.paddedSize.y;
            let bottomRowIndex: number = topRowIndex + ( m.paddedSize.y - 1 );

            // Get top-most row
            let topRowCell: ISymbolMatrixCell = m.getCellAt( topRowIndex, true );
            let topRowSymbol: IDisplaySymbol = topRowCell.getSymbol();

            // Get bottom-most row
            let bottomRowCell: ISymbolMatrixCell = m.getCellAt( bottomRowIndex, true );

            // Shift all but top-most row
            for ( let y = 0; y < m.paddedSize.y - 1; y++ ) {
                let currentRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y, true );
                let belowRow: ISymbolMatrixCell = m.getCellAt( topRowIndex + y + 1, true );
                currentRow.setSymbol( belowRow.getSymbol() );
            }

            // Move top row's symbol to bottom
            topRowSymbol.transform.position.y += bottomRowCell.getBoundary().size.y + bottomRowCell.size.y;
            bottomRowCell.setSymbol( topRowSymbol );
        }

        /**
         * Performs a shift to the right.
         * @param params The parameters describing the shift which should occur.
         */
        protected shiftRight( params: ISymbolMatrixShiftOperationParams ): void {
            let m = this._matrix;

            // Derive range indices
            let leftColIndex: number = params.index * m.paddedSize.x;
            let rightColIndex: number = leftColIndex + ( m.paddedSize.x - 1 );

            // Get left-most column
            let leftColCell: ISymbolMatrixCell = m.getCellAt( leftColIndex, true );

            // Get right-most column
            let rightColCell: ISymbolMatrixCell = m.getCellAt( rightColIndex, true );
            let rightColSymbol: IDisplaySymbol = rightColCell.getSymbol();

            // Shift all but right-most column
            for ( let x = m.paddedSize.x - 1; x >= 1; x-- ) {
                let currentCol: ISymbolMatrixCell = m.getCellAt( leftColIndex + x, true );
                let leftCol: ISymbolMatrixCell = m.getCellAt( leftColIndex + x - 1, true );
                currentCol.setSymbol( leftCol.getSymbol() );
            }

            // Move right column's symbol to left
            rightColSymbol.transform.position.x -= rightColCell.getBoundary().size.x + rightColCell.size.x;
            leftColCell.setSymbol( rightColSymbol );
        }

        /**
         * Performs a shift to the left.
         * @param params The parameters describing the shift which should occur.
         */
        protected shiftLeft( params: ISymbolMatrixShiftOperationParams ): void {
            let m = this._matrix;

            // Derive range indices
            let leftColIndex: number = params.index * m.paddedSize.x;
            let rightColIndex: number = leftColIndex + ( m.paddedSize.x - 1 );

            // Get left-most column
            let leftColCell: ISymbolMatrixCell = m.getCellAt( leftColIndex, true );
            let leftColSymbol: IDisplaySymbol = leftColCell.getSymbol();

            // Get right-most column
            let rightColCell: ISymbolMatrixCell = m.getCellAt( rightColIndex, true );

            // Shift all but left-most column
            for ( let x = 0; x < m.paddedSize.x - 1; x++ ) {
                let currentCol: ISymbolMatrixCell = m.getCellAt( leftColIndex + x, true );
                let rightCol: ISymbolMatrixCell = m.getCellAt( leftColIndex + x + 1, true );
                currentCol.setSymbol( rightCol.getSymbol() );
            }

            // Move top column's symbol to bottom
            leftColSymbol.transform.position.x += rightColCell.getBoundary().size.x + rightColCell.size.x;
            rightColCell.setSymbol( leftColSymbol );
        }

    }
}
