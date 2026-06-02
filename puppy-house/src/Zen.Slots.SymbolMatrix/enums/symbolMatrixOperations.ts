module Zen.Slots {

    /**
     * Default operations that a SymbolMatrix can perform. Note that these aren't required,
     * the user can create and invoke their own operations for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixOperations {

        /**
         * An operation hook that is sent prior to an actual hook occurring, allowing
         * easy access to the state prior to a shift occurring.
         */
        PRE_SHIFT = "SymbolMatrixOperations:PreShift",

        /**
         * Performs a shift operation, which occurs when a symbol has extended
         * beyond its cell boundary *and* before the symbol has been swapped.
         */
        SHIFT = "SymbolMatrixOperations:Shift",

        /**
         * Performs a shift operation, which occurs when a symbol has extended
         * beyond its cell boundary *and* after the swap has been swapped.
         */
        POST_SHIFT = "SymbolMatrixOperations:PostShift",

        /**
         * Updates and replaces one or more symbols, allowing to change symbols throughout spinning.
         */
        REPLACE_SYMBOL = "SymbolMatrixOperations:ReplaceSymbol",

        /**
         * Updates and replaces one or more symbols, allowing to change symbols at spin completion time.
         */
        SET_RESULT_SYMBOLS = "SymbolMatrixOperations:SetResultSymbols",

        /**
         * Performs a layout operation, which typically will perform layout/positioning operations
         * on individual cells, for example arranging in a grid.
         */
        LAYOUT = "SymbolMatrixOperations:Layout",

        /**
         * Performs a layout operation, which typically will perform layout/positioning operations
         * on individual cells, for example arranging in a grid.
         */
        TRANSPOSE_BY_DELTAS = "SymbolMatrixOperations:TransposeByDeltas",

        /**
         * Performs any final updates to the target landing symbols based on the attached modifiers.
         */
        UPDATE_REEL_TARGETS = "SymbolMatrixOperations:UpdateReelTargets",

        /**
         * Restores the content of this symbol matrix from the reel state data.
         */
        RESTORE_MATRIX = "SymbolMatrixOperations:RestoreMatrix",

        /**
         * Inserts a symbol result into any listening entities.
         */
        INSERT_RESULT = "SymbolMatrixOperations:INSERT_RESULT",

        /**
         * Performs a sync operation.
         */
        SYNC_REELS = "SymbolMatrixOperations:SYNC_REELS",

        /**
         * A generic operation that can be sent (typically at the start of a new spin) that will notifies
         * any listeners that it may reset any states that were tracked over the duration of an individual
         * spin. One example of this is the SymbolMatrixSymbolGrid, which resets its `numShifts` counter.
         */
        RESET_STATES = "SymbolMatrixOperations:RESET_STATES",
    }

}
