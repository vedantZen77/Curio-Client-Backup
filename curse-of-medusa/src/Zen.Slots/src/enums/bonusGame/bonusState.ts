module Zen.Slots {

    /**
     * Enumeration of bonus game states
     */
    export enum BonusState {

        /**
         * Bonus game has no current state and is unused
         */
        UNUSED,

        /**
         * Player has just started bonus game
         */
        STARTING,

        /**
         * Player is currently in the middle of this bonus game
         */
        ACTIVE,

        /**
         * Player has just completed this bonus game
         */
        COMPLETE,

        /**
         * Player has suspended this bonus game
         */
        SUSPENDED,
    }
}
