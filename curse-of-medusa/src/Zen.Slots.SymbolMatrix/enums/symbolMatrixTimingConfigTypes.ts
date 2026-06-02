module Zen.Slots {

    /**
     * Default SymbolMatrix timing config types. Note that these aren't required,
     * the user can create and define their own modifiers for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixTimingConfigTypes {

        /**
         * Base timing config for a spinning game.
         */
        SPINNING_BASE = "baseSpinningTimingConfig",

        /**
         * Base timing config for a cascading game.
         */
        CASCADING_BASE = "baseCascadingTimingConfig",

        /**
         * Timing config for a cascading game, where the timings are achieved via sorting the symbols.
         */
        CASCADING_SORTED_SYMBOL = "sortedSymbolCascadingTimingConfig",

        /**
         * Timing config for a cascading game, where the timings are achieved via symbol groups.
         */
        CASCADING_SYMBOL_GROUP = "symbolGroupCascadingTimingConfig",
    }
}