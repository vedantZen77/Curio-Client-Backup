module Zen {

    /**
     * The names of commonly-used automation timers.
     */
    export enum AutomationTimers {

        /** The startup timer. */
        STARTUP = "startup",

        /** The game ready timer. */
        GAME_READY = "gameReady",

        /** When the "continue" button is shown. */
        CONTINUE_SHOWN = "continueShown",

        /** When the game controller initializes. */
        INIT = "init"
    }
}