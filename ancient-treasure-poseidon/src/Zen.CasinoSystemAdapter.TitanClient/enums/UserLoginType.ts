module Zen.CasinoSystemAdapter {

    /**
     * The user login type
     * 
     * This enumeration is only exported as strings; it is local to this file.
     */
    export enum UserLoginType {
        /**
         * User login type is unknown
         */
        UNKNOWN = "Unknown",

        /**
         * User is a real player, spending real money
         */
        REAL = "Real",

        /**
         * Game is in "demo" mode
         */
        DEMO = "Demo",

        /**
         * Game is a guest (not entirely sure how this is defined from V's perspective)
         * @deprecated
         */
        GUEST = "Guest",

        /**
         * Game is running in Practice Mode
         */
        PRACTICE = "Practice"
    }
}