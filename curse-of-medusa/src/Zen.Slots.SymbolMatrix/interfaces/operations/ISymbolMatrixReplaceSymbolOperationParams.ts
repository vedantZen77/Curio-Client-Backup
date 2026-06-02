module Zen.Slots {

    /**
     * Operation parameters for the REPLACE_SYMBOL and SET_RESULT_SYMBOLS operation params.
     */
    export interface ISymbolMatrixUpdateSymbolModifierParams {

        /**
         * Cells to be operated on.
         */
        cells: ISymbolMatrixCell[];

        /**
         * (Optional) Symbol names to be set, correlating 1-to-1 with the passed cells.
         */
        symbols?: string[];

        /**
         * (Optional) Symbol animation states to be set, correlating 1-to-1 with the passed symbols.
         */
        animationStates?: string[];

        /**
         * (Optional) Symbol meta data to set, correlating 1-to-1 with the passed symbols.
         */
        symbolMetaData?: any[];

        /**
         * (Optional) Reel strip targets to be set, correlating 1-to-1 with the passed cells.
         */
        targets?: number[];

        /**
         * (Optional) Index of reel strip to read from.
         */
        reelStripIndex?: number;

        /**
         * (Optional) The number of shifts until stop.
         */
        numShiftsUntilStop?: number;

    }
}