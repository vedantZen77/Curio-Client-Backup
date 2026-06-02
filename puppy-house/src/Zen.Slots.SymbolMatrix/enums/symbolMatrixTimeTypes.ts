module Zen.Slots {

    /**
     * Default SymbolMatrix time types. Note that these aren't required,
     * the user can create and define their own time types for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixTimeTypes {

        /** A delay before the first symbol included in the animation. */
        DELAY_BEFORE_FIRST_VALID_SYMBOL = "delayBeforeFirstValidSymbol",

        /** A delay between symbol groups. */
        DELAY_BETWEEN_SYMBOL_GROUPS = "delayBetweenSymbolGroups",

        /** A delay between symbols within the same symbol group. */
        DELAY_WITHIN_SYMBOL_GROUP = "delayWithinSymbolGroup",

        /** A delay between sorted symbols. */
        DELAY_BETWEEN_SORTED_SYMBOLS = "delayBetweenSortedSymbols",

        /** A duration of a symbol animation. */
        DURATION_OF_SYMBOL_ANIMATION = "durationOfSymbolAnimation",
    }
}