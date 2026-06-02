module Zen.CasinoSystemAdapter {

    /**
     * Enumeration of all the known relevant configuration options that are defined in RuleSet.json
     */
    export enum RuleSetOptions {

        /**
         * Returns TRUE if "quick spin" is an available option
         * *NOTE*: This does NOT mean whether it's turned on or off; it means whether the user is even allowed to set it.
         * @type {boolean}
         */
        QUICK_SPIN_AVAILABLE = "RuleSet:QUICK_SPIN_AVAILABLE",

        /**
         * Returns TRUE if "quick stop" is an available option for this game
         * @type {boolean}
         */
        QUICK_STOP_AVAILABLE = "RuleSet:QUICK_STOP_AVAILABLE",

        /**
         * Returns the minimum spin time in seconds. "0" or "undefined" means no minimum.
         * @type {number}
         */
        MINIMUM_SPIN_TIME = "RuleSet.MINIMUM_SPIN_TIME",
    }
}
