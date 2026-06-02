module Zen.GameServiceAdapter {

    /**
     * Enumeration of possible directions of win sequences
     */
    export enum ASFWinDirection {

        /**
         * Sequence is a payline going from left to right
         */
        LEFT_TO_RIGHT = "leftToRight",

        /**
         * Sequence is a payline going right to left
         */
        RIGHT_TO_LEFT = "rightToLeft",

        /**
         * Sequence is a scatter
         */
        SCATTER = "scatter",

        /**
         * Sequence is unordered with no specific direction
         */
        UNORDERED = "unOrdered",
    }
}