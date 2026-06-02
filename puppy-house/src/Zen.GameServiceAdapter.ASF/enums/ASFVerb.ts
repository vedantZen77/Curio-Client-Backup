module Zen.GameServiceAdapter {

    /**
     * Enumeration of support ASF request/response verbs
     */
    export enum ASFVerb {

        /**
         * Refresh request. Should be the first request made of ASF
         */
        REFRESH = "Refresh",

        /**
         * Base game spin request
         */
        SPIN = "Spin",

        /**
         * Respin request
         */
        RESPIN = "Respin",

        /**
         * Free spin spin request
         */
        FREE_SPIN = "FreeSpin",

        /**
         * Reject the current free game offer
         */
        REJECT_FREE_GAME = "RejectFreeGames",

        /**
         * Make a selection in the bonus game
         */
        BONUS_PICK = "BonusPick",

        /**
         * Free spins choice request
         */
        FREE_SPINS_CHOICE = "FreeSpinsChoice",

        /**
         * An error condition (response only)
         */
        ERROR = "Error",

        /**
         * Base game spin with purchase option enabled
         */
        PURCHASE = "Purchase",

        /**
         * Get progressive information
         */
        GET_PROG_INFO = "GetProgInfo",
    }
}