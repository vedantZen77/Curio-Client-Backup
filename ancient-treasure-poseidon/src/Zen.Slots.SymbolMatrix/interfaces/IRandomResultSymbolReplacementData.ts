
module Zen.Slots {

    /**
     * The data structure representing all of the information for performing Random Result Symbol Replacement.
     */
    export interface IRandomResultSymbolReplacementData {

        /**
         * The vis area (including the padding), including any replacements to make.  If undefined, no replacements should be done for
         * the current spin.
         */
        visAreaIncludingPaddingWithReplacements?: string[][];

        /**
         * The vis area, including any replacements to make.  If undefined, no replacements should be done for
         * the current spin.
         */
        visAreaWithReplacements?: string[][];

        /**
         * The positions that should be replaced.  The first index is the pass, and the second index is the position
         * within that pass.  Each position is a number[], which holds the indices for indexing into the vis area.
         */
        replacedVisAreaPositions?: number[][][];
    }
}