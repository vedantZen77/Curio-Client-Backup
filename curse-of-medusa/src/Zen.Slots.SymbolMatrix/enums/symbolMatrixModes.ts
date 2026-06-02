module Zen {

    /**
     * Default modes that a SymbolMatrix can be in. Note that these aren't required,
     * the user can set their own modes for game-specific needs. These are supplied
     * as a convenience and to avoid hard-coded strings.
     */
    export enum SymbolMatrixModes {

        /**
         * Typically associated with a default spin (no quickstop, no anticipation).
         */
        DEFAULT = "default",

        /**
         * Timing mode used when quick spin is enabled.
         */
        QUICK_SPIN = "quickSpin",

        /**
         * Timing mode used when turbo spin is enabled.
         */
        TURBO_SPIN = "turboSpin",

        /**
         * Timing mode used when the player initiates a quickstop.
         */
        QUICK_STOP = "quickStop",

        /**
         * Typically associated with reel anticipation.
         */
        ANTICIPATION = "anticipation",

        /**
         * Anticipation while in quick spin.
         */
        ANTICIPATION_QUICK = "anticipationQuick"

    }

}