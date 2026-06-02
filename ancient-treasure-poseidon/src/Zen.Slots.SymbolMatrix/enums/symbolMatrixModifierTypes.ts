module Zen.Slots {

    /**
     * Default SymbolMatrix modifier types. Note that these aren't required,
     * the user can create and define own modifiers for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixModifierTypes {

        /**
         * A modifier that performs shift operations.
         */
        SHIFT = "symbolMatrixShiftModifier",

        /**
         * A modifier that can update a cell's symbol.
         */
        UPDATE_SYMBOL = "symbolMatrixUpdateSymbolModifier",

        /**
         * A modifier that lays the matrix cells out in a grid.
         */
        GRID_LAYOUT = "symbolMatrixGridLayoutModifier",

        /**
         * A modifier which displays stacked symbols as a single group.
         */
        GROUPED_STACK = "symbolMatrixGroupedStackModifier",

        /**
         * A modifier which displays stacked or jumbo symbols as a single group.
         */
        GROUPED_JUMBO = "symbolMatrixGroupedJumboModifier",

        /**
         * A modifier which replaces the result symbols with symbols acquired via the RANDOM_RESULT_SYMBOL_REPLACEMENT_DATA data key.
         */
        RANDOM_RESULT_SYMBOL_REPLACEMENT = "symbolMatrixRandomResultSymbolReplacementModifier",

        /**
         * A modifier that modifies symbol animation states based off an animator's spin speed.
         */
        SPIN_SPEED_ANIMATION_STATE = "symbolMatrixSpinSpeedAnimationStateModifier",

        /**
         * A modifier which sorts symbols by configured depth.
         */
        DEPTH_SORT = "symbolMatrixDepthSortModifier",

        /**
         * A modifier which allows a symbol to visually "continue" spinning, which is particularly
         * useful for oversized symbols like those with trails.
         */
        SYMBOL_TRAIL = "symbolMatrixSymbolTrailModifier",

        /**
         * A modifier which provides stacked/jumbo symbol functionality.
         */
        JUMBO = "symbolMatrixJumboModifier",

        /**
         * A modifier that replaces mapped new symbols, as they are introduced, with alternate symbols.
         */
        MAPPED_SYMBOL_REPLACEMENT = "symbolMatrixMappedSymbolReplacement",

        /**
         * A modifier that updates a cell's symbol for matrices with dynamic symbol size.
         * Supports setting animation states based on the number of symbols in the given cell's column.
         */
        DYNAMIC_SYMBOL_SIZE_UPDATE_SYMBOL = "Zen.Slots.SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_UPDATE_SYMBOL",

        /**
         * A modifier that performs shift operations for matrices with dynamic symbol sizes.
         */
        DYNAMIC_SYMBOL_SIZE_SHIFT = "Zen.Slots.SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_SHIFT",

        /**
         * A modifier that lays out matrices with dynamic symbol sizes.
         */
        DYNAMIC_SYMBOL_SIZE_GRID_LAYOUT = "Zen.Slots.SymbolMatrixModifierTypes.DYNAMIC_SYMBOL_SIZE_LAYOUT",

    }
}
