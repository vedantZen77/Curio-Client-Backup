module Zen.Slots {

    /**
     * Enumeration of data keys related to autoplay settings
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPIN_AMOUNTS );
     */
    export enum AutoPlayData {

        /**
         * Returns TRUE if autoplay is available
         * @type {boolean}
         */
        IS_AVAILABLE = "AutoPlay.IsAvailable",

        /**
         * Returns TRUE if autoplay is currently active
         * @type {boolean}
         */
        IS_ACTIVE = "AutoPlay.IsActive",

        /**
         * Array of the available spin amounts, as defined through external configuration
         * @type {number[]}
         */
        SPIN_AMOUNTS = "AutoPlay.SpinAmounts",

        /**
         * The total number of spins that were selected when autoplay started
         * @type {number}
         */
        SPINS_TOTAL = "AutoPlay.SpinsTotal",

        /**
         * The number of spins made so far using autoplay
         * @type {number}
         */
        SPINS_MADE = "AutoPlay.SpinsMade",

        /**
         * Returns TRUE if the "custom" option is available
         * @type {boolean}
         */
        HAS_CUSTOM = "AutoPlay.HasCustom",

        /**
         * Returns TRUE if the "custom" option is available and ALWAYS required
         * @type {boolean}
         */
        HAS_CUSTOM_ALWAYS = "AutoPlay.HasCustomAlways",

        /**
         * Returns TRUE if the "until stop" option is available
         * @type {boolean}
         */
        HAS_UNTIL_STOP = "AutoPlay.HasUntilStop",

        /**
         * TRUE if the "custom" option is available while in Free Games
         * @type {boolean}
         */
        ALLOW_CUSTOM_IN_FREEGAMES = "AutoPlay.ALLOW_CUSTOM_IN_FREEGAMES",
    }
}