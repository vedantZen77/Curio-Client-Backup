module Zen.Slots {

    /**
     * Data manager keys specific to telemetry
     */
    export enum AnalyticsData {
        /**
         * TRUE if background sounds are enabled (not muted), used by analytics
         * @type {boolean}
         */
        SOUND_BACKGROUND = "Zen.Slots.AnalyticsData.SOUND_BACKGROUND",

        /**
         * TRUE if game sounds are enabled (not muted), used by analytics
         * @type {boolean}
         */
         SOUND_GAME = "Zen.Slots.AnalyticsData.SOUND_GAME",
    }
}