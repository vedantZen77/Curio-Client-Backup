
module Zen.Slots {

    /**
     * Enumeration of pick types, which defines whether a pick in a bonus game
     * was made by the player or made automatically at the end of the bonus game
     */
    export enum BonusPickType {

        /**
         * Pick was made automatically by the game
         */
        GAME,

        /**
         * Pick was made by the user
         */
        PLAYER,
    }
}
