module Zen.Slots {

    /**
     * Enumeration for a type of spin. Used by external metrics.
     * 
     * These methods mirror what is currently defined in V internally; they are not all supported,
     * not even by V.
     */
    export enum SpinMethod {

        /**
         * Normal spin initiated with a reel "tap" event
         * 
         * METHOD_REEL_TAP = 1
         */
        REEL_TAP = "ReelTap",

        /**
         * Normal spin initiated with a "tap" event
         *
         * METHOD_TAP = 2
         */
        TAP = "Tap",

        /**
         * Normal spin initiated with a "click" event
         *
         * METHOD_CLICK = 7
         */
        CLICK = "Click",

        /**
         * Normal spin initiated with a "swipe" event (currently unsupported)
         *
         * METHOD_SWIPE = 3
         */
        SWIPE = "Swipe",

        /**
         * Automatic spin due to free spins
         *
         * METHOD_FREESPIN = 5
         */
        FREE_SPINS = "FreeSpin",

        /**
         * Automatic spin due to autoplay
         *
         * METHOD_AUTOPLAY = 4
         */
        AUTO_PLAY = "AutoPlay",

        /**
         * Spin initiated with space bar
         *
         * METHOD_SPACE_TO_SPIN = 8
         */
        SPACE_TO_SPIN = "SpaceToSpin",

        /**
         * Spin in free games (not currently used)
         * 
         * Not mapped to any numeric value in V
         */
        FREE_GAME_SPIN = "FreeGameSpin",
    }
}