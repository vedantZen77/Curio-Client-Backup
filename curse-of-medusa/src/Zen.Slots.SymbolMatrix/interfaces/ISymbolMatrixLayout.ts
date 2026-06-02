module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixLayout.
     */
    export interface ISymbolMatrixLayout {

        /**
         * Routine to layout the symbol matrix cells.
         * @param matrix 
         * @param cell
         */
        layoutCell( matrix: ISymbolMatrix, cell: ISymbolMatrixCell ): void;
    }

}