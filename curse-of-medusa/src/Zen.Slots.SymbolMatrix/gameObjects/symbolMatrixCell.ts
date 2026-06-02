module Zen.Slots {

    /**
     * A SymbolMatrixCell is a cell that belongs to a SymbolMatrix. A cell contains a single
     * symbol, has a boundary, a unique index, a position in space, as well as a size. However
     * a cell is not a display object, but can reference a display object (symbol).
     */
    export class SymbolMatrixCell implements ISymbolMatrixCell {

        // Reference to the symbol belonging to this cell
        private _symbol: Zen.Slots.IDisplaySymbol;

        // The boundary of this cell. When the cell's containing symbol leaves the boundary of this cell,
        // it's assumed some sort of trigger will typically occur, such as a shift.
        private _boundary: Zen.Rectangle;

        // A reference to the symbol matrix which created this cell.
        private _symbolMatrix: SymbolMatrix;

        /**
         * The cell which this cell points to. The pointed cell's symbol will be retrieved when {@link getSymbol}
         * is called if there is one set.
         */
        protected _pointerCell: ISymbolMatrixCell;

        /**
         * The 1d, numeric index associated with this cell.
         */
        public readonly index: number;

        /**
         * The local position of this cell in world space.
         */
        public position: Zen.Vector3;

        /**
         * The size of this cell.
         */
        public size: Zen.Vector3;

        /**
         * Creates an instance of a SymbolMatrixCell.
         * @param matrix The matrix creating this cell.
         * @param index The index of this cell.
         * @param config The configuration used to create this cell.
         */
        public constructor( matrix: SymbolMatrix, index: number, config: SymbolMatrixCellConfig ) {
            this._symbolMatrix = matrix;
            this.index = index;
            this.position = config.position.clone();
            this.size = config.size.clone();
            this._boundary = config.boundary.clone();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._symbol = undefined;
            this._symbolMatrix = undefined;
        }

        /**
         * Updates this matrix cell. Required to update the contained symbol.
         * @param dt The delta time in seconds since the last update.
         */
        public update( dt: number ): void {
            if ( Utilities.exists( this._symbol ) ) {
                this._symbol.update( dt );
            }
        }

        /**
         * Sets the associated symbol on this cell.
         * @param symbol 
         */
        public setSymbol( symbol: Zen.Slots.IDisplaySymbol ): void {
            this._symbol = symbol;
        }

        /**
         * Returns the symbol associated with this cell.
         */
        public getSymbol(): Zen.Slots.IDisplaySymbol {
            if ( Zen.Utilities.exists( this._pointerCell ) ) {
                return this._pointerCell.getSymbol();
            } else {
                return this._symbol;
            }
        }

        /**
         * Set the cell which this cell will act as a pointer to. This cell will then return its pointer cell's symbol in place of its own.
         * @param cell The new pointer cell which this cell references.
         */
        public setPointerCell( cell: Zen.Slots.ISymbolMatrixCell ): void {
            this._pointerCell = cell;
        }

        /**
         * Gets the cell which this cell is currently acting as a pointer to.
         * @returns The pointer cell of this cell, or undefined if one isn't set.
         */
        public getPointerCell(): Zen.Slots.ISymbolMatrixCell {
            return this._pointerCell;
        }

        /**
         * Sets the boundary for this cell.
         * @param boundary
         */
        public setBoundary( boundary: Zen.Rectangle ): void {
            this._boundary = boundary;
        }

        /**
         * Returns the boundary for this cell.
         */
        public getBoundary(): Zen.Rectangle {
            return this._boundary;
        }

        /**
         * Returns the symbol matrix that created this cell.
         */
        public getSymbolMatrix(): SymbolMatrix {
            return this._symbolMatrix;
        }
    }

}