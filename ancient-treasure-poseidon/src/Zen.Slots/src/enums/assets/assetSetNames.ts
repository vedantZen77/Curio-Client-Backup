module Zen.Slots {

    /**
     * Names of commonly-used slot game asset sets.
     */
    export enum AssetSetNames {

        /**
         * Assets required to set up the game and common to all features within the game.
         */
        COMMON = "Zen.Slots.AssetSetNames.COMMON",

        /**
         * Assets for the console interface.
         */
        CONSOLE = "Zen.Slots.AssetSetNames.CONSOLE",

        /**
         * A virtual asset set representing the game having started, used to defer load assets only after the game is playable.
         */
        GAME_STARTED = "Zen.Slots.AssetSetNames.GAME_STARTED",

        /**
         * Assets for the paytable screen.
         */
        PAYTABLE = "Zen.Slots.AssetSetNames.PAYTABLE",

        /**
         * Additional images used in the paytable. Defer load these.
         */
        PAYTABLE_IMAGES = "Zen.Slots.AssetSetNames.PAYTABLE_IMAGES"
    }
}