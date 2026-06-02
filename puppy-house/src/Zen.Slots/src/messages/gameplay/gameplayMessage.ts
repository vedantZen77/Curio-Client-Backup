module Zen.Slots {

    /**
     * Messages specific to game play (spin requests, action allowed/denied, etc)
     */
    export enum GameplayMessage {

        /**
         * Message sent to CasinoSystemAdapter to see if we can actually spin
         * @type {Zen.Slots.GameplayRequest} The gameplay request information
         */
        REQUEST_ACTION = "Zen.Slots.GameplayMessage.REQUEST_ACTION",

        /**
         * Message sent by the CasinoSystemAdapter to indicate that we can proceed with spin
         */
        ON_ACTION_ALLOWED = "Zen.Slots.GameplayMessage.ON_ACTION_ALLOWED",

        /**
         * Message sent by the CasinoSystemAdapter to indicate that we are not allowed to spin
         */
        ON_ACTION_DENIED = "Zen.Slots.GameplayMessage.ON_ACTION_DENIED",

        /**
         * Message sent by game code to indicate a refresh in the middle of a feature
         */
        ON_FEATURE_REFRESH = "Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH",

        /**
         * Message sent to CasinoSystemAdapter when a wager action is complete
         * @type {number} the total win amount for the wager
         */
        ACTION_COMPLETE = "Zen.Slots.GameplayMessage.ACTION_COMPLETE",

        /**
         * Message sent to CasinoSystemAdapter when a feature is started
         * @type {string} The feature that is started
         */
        FEATURE_STARTED = "Zen.Slots.GameplayMessage.FEATURE_STARTED",

        /**
         * Message sent to CasinoSystemAdapter when a feature is complete
         * @type {string} The feature that is started
         */
        FEATURE_COMPLETE = "Zen.Slots.GameplayMessage.FEATURE_COMPLETE",
    }
}