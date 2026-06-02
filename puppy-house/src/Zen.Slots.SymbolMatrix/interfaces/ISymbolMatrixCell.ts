module Zen.Slots {

    /**
     * The public interface of a SymbolMatrixCell.
     */
    export interface ISymbolMatrixCell extends Zen.IDestroyable {

        /**
         * The 1d, numeric index associated with this cell.
         */
        readonly index: number;

        /**
         * The local position of this cell.
         */
        position: Zen.Vector3;

        /**
         * The size of this cell.
         */
        size: Zen.Vector3;

        /**
         * Updates this matrix cell. Required to update the contained symbol.
         * @param dt The delta time in seconds since the last update.
         */
        update( dt: number ): void;

        /**
         * Sets the associated symbol on this cell.
         * @param symbol 
         */
        setSymbol( symbol: Zen.Slots.IDisplaySymbol ): void;

        /**
         * Returns the symbol associated with this cell.
         */
        getSymbol(): Zen.Slots.IDisplaySymbol;

        /**
         * Set the cell which this cell will act as a pointer to. The cell will then return its pointer cell's symbol in place of its own.
         * @param cell The new pointer cell which this cell references.
         */
        setPointerCell( cell: Zen.Slots.ISymbolMatrixCell ): void;

        /**
         * Gets the cell which the cell is currently acting as a pointer to.
         * @returns The pointer cell of this cell, or undefined if one isn't set.
         */
        getPointerCell(): Zen.Slots.ISymbolMatrixCell;

        /**
         * Sets the boundary for this cell.
         * @param boundary
         */
        setBoundary( boundary: Zen.Rectangle ): void;

        /**
         * Returns the boundary for this cell.
         */
        getBoundary(): Zen.Rectangle;

        /**
         * Returns the symbol matrix that created this cell.
         */
        getSymbolMatrix(): SymbolMatrix;
    }

}