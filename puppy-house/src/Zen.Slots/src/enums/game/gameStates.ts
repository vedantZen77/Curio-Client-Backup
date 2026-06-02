module Zen.Slots {

    /**
     * Defines commonly-used game states.
     */
    export enum GameStates {

        /**
         * In "startup" mode, returned when game is not fully initialized
         */
        STARTUP = "STARTUP",

        /**
         * In "base" game
         */
        BASE_GAME = "BASE_GAME",

        /**
         * In free spins
         */
        FREE_SPINS = "FREE_SPINS",

        /**
         * In base game, but just completed free spins
         */
        FREE_SPINS_COMPLETE = "FREE_SPINS_COMPLETE",

        /**
         * Free spins just triggered.
         */
        FREE_SPINS_STARTED = "FREE_SPINS_STARTED",

        /**
         * In super free spins
         */
        SUPER_FREE_SPINS = "SUPER_FREE_SPINS",

        /**
         * In base game, but just completed super free spins
         */
        SUPER_FREE_SPINS_COMPLETE = "SUPER_FREE_SPINS_COMPLETE",

        /**
         * Super free spins just triggered.
         */
        SUPER_FREE_SPINS_STARTED = "SUPER_FREE_SPINS_STARTED",

        /**
         * In max free spins
         */
        MAX_FREE_SPINS = "MAX_FREE_SPINS",

        /**
         * In base game, but just completed max free spins
         */
        MAX_FREE_SPINS_COMPLETE = "MAX_FREE_SPINS_COMPLETE",

        /**
         * Max free spins just triggered.
         */
        MAX_FREE_SPINS_STARTED = "MAX_FREE_SPINS_STARTED",

        /**
         * Starting the wheel bonus
         */
        WHEEL_STARTED = "WHEEL_STARTED",

        /**
         * Wheel bonus completed
         */
        WHEEL_COMPLETE = "WHEEL_COMPLETE",

        /**
         * Starting respin
         */
        RESPIN_STARTED = "RESPIN_STARTED",

        /**
         * Respin completed
         */
        RESPIN_COMPLETE = "RESPIN_COMPLETE",

        /**
         * Intro screen stage (separate from base game)
         * Used only on the client side to drive intro.json level and input behavior.
         */
        INTRO_SCREEN_STATE = "INTRO_SCREEN_STATE",
    }
}