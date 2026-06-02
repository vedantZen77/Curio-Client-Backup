module Zen.GameServiceAdapter {

    /**
     * Defines what type of slot game it is; whether it's by lines or by ways
     */
    export enum ASFGameType {

        /**
         * Game is a "lines" game. This is the default
         */
        LINES = "Lines",

        /**
         * Game is a "ways" game
         */
        WAYS = "Ways",
    }
}