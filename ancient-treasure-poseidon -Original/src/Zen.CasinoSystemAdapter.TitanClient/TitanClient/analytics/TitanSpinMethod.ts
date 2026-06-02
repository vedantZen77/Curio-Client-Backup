module Zen.CasinoSystemAdapter {

    /**
     * Collection of keys used by analytics
     * 
     * These are the KEY_METHOD values taken directly from the Titan source 
     * (GameAnalyticsClient\src\gameanalytics-common\src\ContextItems.ts)
     */
    // tslint:disable-next-line: naming-convention variable-name
    export const TitanSpinMethod = {
        /**
         * The value for a  Spin initiated via a Reel Tap (Mobile).
         */
        METHOD_REEL_TAP: 'ReelTap',

        /**
         * The value for a Tap interaction.
         */
        METHOD_TAP: 'Tap',

        /**
         * The value for a Swipe interaction.
         */
        METHOD_SWIPE: 'Swipe',

        /**
         * The value for a Click interaction.
         */
        METHOD_CLICK: 'Click',

        /**
         * The value for an automatic interaction during AutoPlay.
         */
        METHOD_AUTOPLAY: 'AutoPlay',

        /**
         * The value for an automatic interaction during FreeSpin.
         */
        METHOD_FREESPIN: 'FreeSpin',
    };
}