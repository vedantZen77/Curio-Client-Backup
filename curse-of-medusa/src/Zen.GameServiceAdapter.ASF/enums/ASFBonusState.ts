module Zen.GameServiceAdapter {

    /**
     * Enumeration of bonus game states, as defined internally by ASF
     */
    export enum ASFBonusState {

        /**
         * Collecting tickets (whatever that means)
         */
        COLLECTING_TICKETS = 0,

        /**
         * Player has just started bonus game
         */
        STARTING_BONUS = 1,

        /**
         * Player is currently in the middle of this bonus game
         */
        BONUS_ACTIVE = 2,

        /**
         * Player has just completed this bonus game
         */
        BONUS_COMPLETE = 3,

        /**
         * Player has suspended this bonus game
         */
        BONUS_SUSPENDED = 4,
    }
}
