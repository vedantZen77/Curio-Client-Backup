module Zen.Slots {

    /**
     * Enumeration of data keys related to automation
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.AutomationData.IS_GAME_READY );
     */
    export enum AutomationData {

        /**
         * Returns TRUE if the "game ready" message has been processed.
         * This usually is TRUE when the V splash screen is removed.
         * @type {boolean}
         */
        IS_GAME_READY = "Automation.IsGameReady",

        /**
         * Returns TRUE if the asset manager is done loading all assets that may be pending
         * @type {boolean}
         */
        IS_FULLY_LOADED = "Automation.IsFullyLoaded",
    }
}
