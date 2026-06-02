module Zen.Slots {

    /**
     * Defines game properties.
     */
    export enum WinPresentationInterrupt {

        /**
         * Win presentation was interrupted by a user action (click, tap, keypress)
         */
        USER_ACTION = "UserAction",

        /**
         * Win presentation was interrupted by a spin
         */
        SPIN = "Spin",

        /**
         * Win presentation was interrupted by a bet change
         */
        BET_CHANGE = "BetChange",
    }
}