module Zen {

    /**
     * Analytics component
     */
    export interface IAnalyticsGroup {

        /**
         * The ID of the event that gets sent to analytics.
         */
        readonly eventID: string;

        /**
         * Message saying that we want to send this analytics event.
         */
        readonly callMessage: string;

        /**
         * Collection of fields that are to be extracted from the parcel being monitored
         */
        readonly parcelFields?: Dictionary<string>;

        /**
         * This contains anything we're looking for that can be found directly in the data manager, since there are so many.
         * The key is what to call it in telemetry, and the value is what to look up in the data manager.
         */
        readonly standardLookUp?: Dictionary<string>;

        /**
         * For things found directly in the data manager that are only tracked in desktop.
         */
        readonly desktopStandard?: Dictionary<string>;

        /**
         * For things found directly in the data manager that are only tracked in mobile.
         */
        readonly mobileStandard?: Dictionary<string>;

        /**
         * For things that can't be called directly from the data manager, whether they need some code around them or are found elsewhere.
         * The key is what to call it in telemetry, and the value corresponds to a custom private function that gets called.
         */
        readonly customLookUp?: Dictionary<string>;

        /**
         * For things that require custom code that are only tracked in desktop.
         */
        readonly desktopCustom?: Dictionary<string>;

        /**
         * For things that require custom code that are only tracked in mobile.
         */
        readonly mobileCustom?: Dictionary<string>;

        /**
         * Set this to true in Game Ready to get data from V and the service.
         */
        readonly shouldGetVData?: boolean;

        /**
         * Array of field names that are to be populated from external clients, such as casino or game service.
         * This is so that events, rather than include everything, can be more selective about what client fields
         * they include in telemetry.
         */
        readonly clientFieldList?: string[];

        /**
         * If this exists, it contains the messages to listen to for tracking where the bet was last set.
         * The format is MessageName: analyticsRecord
         */
        readonly betLastSetFrom?: Dictionary<string>;

        /**
         * If this exists, it contains the messages to listen to for tracking where quickspin was last set.
         * The format is MessageName: analyticsRecord
         */
        readonly quickSpinLastSetFrom?: Dictionary<string>;

        /**
         * If this exists, it contains the messages to listen to for tracking where a spin was last made from.
         * The format is MessageName: analyticsRecord
         */
        readonly spinOrigin?: Dictionary<string>;

        /**
         * If this exists, it contains the messages to listen to for tracking where a quick stop/interrupt was last made from.
         * The format is MessageName: analyticsRecord
         */
        readonly stopOrigin?: Dictionary<string>;

        /**
         * If this exists, it contains the messages any tracked timers are listening for to reset them.
         * The format is MessageName: TimerName
         */
        readonly timers?: Dictionary<string>;

        /**
         * If this exists, it maps the game states to game modes to print.
         */
        readonly gameModeMap: Dictionary<string>;

        /**
         * If this exists, maps the spin button position in code to the one we're printing out.  This one is for portrait.
         */
        readonly portraitSpinButtonMap?: number[];

        /**
         * Same as portraitSpinButtonMap, but for landscape.
         */
        readonly landscapeSpinButtonMap?: number[];

        /**
         * If this exists, whether or not to reset tracking where the bet was last set after each spin.
         */
        readonly betLastSetFromReset?: boolean;

        /**
         * If this exists, whether or not to reset tracking where quickspin was last set after each spin.
         */
        readonly quickSpinLastSetFromReset?: boolean;

        /**
         * If this exists, whether or not to reset tracking where spinOrigin was last set after each spin.
         */
        readonly spinOriginReset?: boolean;

        /**
         * The name of the game, so that we can get its version.
         */
        readonly gameName?: string;
    }
}