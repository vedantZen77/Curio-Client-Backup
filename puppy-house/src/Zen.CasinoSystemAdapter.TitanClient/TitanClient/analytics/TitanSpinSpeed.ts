module Zen.CasinoSystemAdapter {

    /**
     * Collection of keys used by analytics
     * 
     * These are the KEY_SPIN_SPEED values taken directly from the Titan source 
     * (GameAnalyticsClient\src\gameanalytics-common\src\ContextItems.ts)
     */
    // tslint:disable-next-line: naming-convention variable-name
    export const TitanSpinSpeed = {
        /**
         * The value for Normal spin speed.
         */
        SPIN_SPEED_NORMAL: 'Normal',

        /**
         * The value for QuickSpin spin speed.
         */
        SPIN_SPEED_QUICKSPIN: 'QuickSpin',

        /**
         * The value for Turbo spin speed.
         */
        SPIN_SPEED_TURBO: 'Turbo',

        /**
         * The value for spin speed when the User presses the spin button and then presses the 
         * stop button before the reels resolve.
         */
        SPIN_SPEED_SPINSTOP: 'SpinStop',
    };
}