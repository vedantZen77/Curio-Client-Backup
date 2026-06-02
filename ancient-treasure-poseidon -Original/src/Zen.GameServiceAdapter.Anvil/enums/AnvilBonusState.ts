module Zen.GameServiceAdapter {

    /**
     * Enumeration of bonus game states, as defined internally by Anvil
     */
    export enum AnvilBonusState {

        /**
         * The bonus game is in progress.
         * If no picks have been made yet, bonus's Session block will have a "pending" field flagged on.
         */
        IN_PROGRESS = 1,

        /**
         * Player has just completed this bonus game
         */
        BONUS_COMPLETE = 2,
    }
}
