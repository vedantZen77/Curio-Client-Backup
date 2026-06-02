module Zen.GameServiceAdapter {

    /**
     * Enumeration of framework states, as defined internally by ASF
     */
    export enum ASFFrameworkState {

        /**
         * Framework state defining that the player is playing a slot game such as base game or free spins
         */
        PLAYING_MAIN_GAME = 0,

        /**
         * Framework state defining that the player is currently playing a bonus game
         */
        PLAYING_ACTIVE_BONUS = 2,

        /**
         * Framework state defining that a player just completed a bonus game and is returning to the "main" game
         */
        BONUS_COMPLETE = 3,
    }
}
