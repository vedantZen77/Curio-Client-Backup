module Zen.Console {

    /**
     * Messages specific to console functionality
     */
    export enum ConsoleMessage {

        /**
         * Enables the console controls (without any filtering).
         */
        ENABLE_CONSOLE_CONTROLS = "ENABLE_CONSOLE_CONTROLS",

        /**
         * Disables the console controls (without any filtering).
         */
        DISABLE_CONSOLE_CONTROLS = "DISABLE_CONSOLE_CONTROLS",

        /**
         * Show the spin button "butterfly"
         */
        SHOW_BUTTERFLY = "SHOW_BUTTERFLY",

        /**
         * Hide the spin button "butterfly"
         */
        HIDE_BUTTERFLY = "HIDE_BUTTERFLY",

        /**
         * Fade in the console
         */
        FADE_IN_CONSOLE = "FADE_IN_CONSOLE",

        /**
         * Fade in the console is complete
         */
        FADE_IN_CONSOLE_COMPLETE = "FADE_IN_CONSOLE_COMPLETE",

        /**
         * Fade out the console
         */
        FADE_OUT_CONSOLE = "FADE_OUT_CONSOLE",

        /**
         * Fade out the console is complete
         */
        FADE_OUT_CONSOLE_COMPLETE = "FADE_OUT_CONSOLE_COMPLETE",

        /**
         * Hide the console menu
         */
        HIDE_CONSOLE_MENU = "HIDE_CONSOLE_MENU",

        /**
         * Hides the feature console's "to continue" content
         */
        HIDE_FEATURE_CONSOLE_EXIT = "HIDE_FEATURE_CONSOLE_EXIT",

        /**
         * Shows the feature console's "to continue" content
         */
        SHOW_FEATURE_CONSOLE_EXIT = "SHOW_FEATURE_CONSOLE_EXIT",

        /**
         * Hides the feature console's active gameplay content
         */
        HIDE_FEATURE_CONSOLE = "HIDE_FEATURE_CONSOLE",

        /**
         * Shows the feature console's active gameplay content
         */
        SHOW_FEATURE_CONSOLE = "SHOW_FEATURE_CONSOLE",

        /**
         * Shows the base game console's active gameplay content
         */
        SHOW_BASE_GAME_CONSOLE = "SHOW_BASE_GAME_CONSOLE",

        /**
         * Hides the base game console's active gameplay content
         */
        HIDE_BASE_GAME_CONSOLE = "HIDE_BASE_GAME_CONSOLE",

        /**
         * Evenly distributes the contents of the console bar on desktop
         */
        DISTRIBUTE_CONSOLE_BAR_FIELDS = "DISTRIBUTE_CONSOLE_BAR_FIELDS"
    }
}