module Zen.Slots {

    /**
     * Various message codes used in most slot games as it relates to symbols
     * and the symbol matrix.
     */
    export enum SymbolMessages {

        /**
         * The SymbolsDataContainer stores some state during a spin, for example if a user requested a quick stop.
         * This message resets the state, and typically will be sent at the beginning of each new round.
         */
        RESET_DATA_STATE = "Symbols.ResetState",

        /**
         * A symbol group has landed during a spin. Note that this occurs prior to the bounce.
         */
        SYMBOL_GROUP_LANDED = "Symbols.SymbolGroupLanded",

        /**
         * A symbol group's breathe has completed.
         */
        SYMBOL_GROUP_BREATHE_COMPLETE = "Symbols.BreatheComplete",

        /**
         * A symbol group's bounce has started.
         */
        ON_SYMBOL_GROUP_BOUNCE_STARTED = "Zen.Slots.SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED",

        /**
         * A symbol matrix animator has completed.
         */
        ANIMATOR_COMPLETE = "Symbols.AnimatorComplete",
    }
}