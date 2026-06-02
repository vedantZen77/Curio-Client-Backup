module Zen.Slots {

    /**
     * Parameters used for a INSERT_RESULT operation.
     */
    export interface ISymbolMatrixInsertResultOperationParams {

        /**
         * Index identifier, which will normally be a reel index, row index, or column index.
         */
        index: number;

        /**
         * Result symbols to be inserted.
         */
        symbols: string[];

        /**
         * Result position to be inserted (optional).
         */
        position?: number;
    }
}