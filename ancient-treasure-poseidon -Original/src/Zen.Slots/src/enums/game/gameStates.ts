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
    }
}