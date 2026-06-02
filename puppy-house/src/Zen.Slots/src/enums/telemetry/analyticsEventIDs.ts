module Zen {

    /**
     * Commonly used Analytic event IDs (often needed for custom clean up)
     */
    export enum AnalyticsEvents {

        /**
         * Quick stop was triggered
         */
        EVENT_QUICK_STOP = "QuickStop",

        /**
         * Spin was requested
         */
        EVENT_SPIN_REQUEST = "Spin_Request"
    }
}