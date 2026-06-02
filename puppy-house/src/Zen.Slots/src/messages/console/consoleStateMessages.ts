module Zen.Console {

    /**
     * The message codes sent to define the console state
     */
    export enum ConsoleStateMessage {

        /**
         * Console is in "base" mode
         */
        CONSOLE_STATE_BASE = "CONSOLE_STATE_BASE",

        /**
         * Console is in "free spins" mode
         */
        CONSOLE_STATE_FREESPINS = "CONSOLE_STATE_FREESPINS",

        /**
         * Console is in a pick/selection mode
         */
        CONSOLE_STATE_PICKS = "CONSOLE_STATE_PICKS",

        /**
         * Console is in a special feature mode
         */
        CONSOLE_STATE_FEATURE = "CONSOLE_STATE_FEATURE",

        /**
         * Console is in a demo/practice play user mode
         */
        CONSOLE_MODE_DEMO = "CONSOLE_MODE_DEMO",

        /**
         * Console is in free games mode
         */
        CONSOLE_MODE_FREEGAMES = "CONSOLE_MODE_FREEGAMES",

        /**
         * Console is in a "real" player mode
         */
        CONSOLE_MODE_REAL = "CONSOLE_MODE_REAL",
        
        /**
         * "Play for real" is ENABLED
         */
        PLAY_FOR_REAL_ENABLED = "PLAY_FOR_REAL_ENABLED",

        /**
         * "Play for real" is DISABLED
         */
        PLAY_FOR_REAL_DISABLED = "PLAY_FOR_REAL_DISABLED", 
        
        SHOW_OUTER_BUY_BUTTON = "SHOW_OUTER_BUY_BUTTON",
        HIDE_OUTER_BUY_BUTTON = "HIDE_OUTER_BUY_BUTTON"
    }
}