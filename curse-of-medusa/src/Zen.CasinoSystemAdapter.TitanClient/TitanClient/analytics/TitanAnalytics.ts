/// <reference path="TitanSpinMethod.ts" />
/// <reference path="TitanSpinSpeed.ts" />

module Zen.CasinoSystemAdapter {

    /**
     * Collection of keys used by analytics
     * 
     * These are taken directly from the Titan source 
     * (GameAnalyticsClient\src\gameanalytics-common\src\ContextItems.ts)
     */
    // tslint:disable-next-line: naming-convention variable-name
    export const TitanAnalytics = {

        /**
         * The context key for the interaction method.
         */
        KEY_METHOD: 'Method',

        /**
         * The context key for spin speed.
         */
        KEY_SPIN_SPEED: 'SpinSpeed',

        /**
         * The context key for currency mode.
         */
        KEY_CURRENCY_MODE: 'CurrencyMode',

        /**
         * The value for credits currency mode.
         */
        CURRENCY_MODE_CREDITS: 'Credits',

        /**
         * The context key for transaction id.
         */
        KEY_TRANSACTION_ID: "TransactionId",

        /**
         * The context key for game sounds.
         */
        KEY_GAME_SOUNDS: "GameSounds",

        /**
         * The context key for win sounds.
         */
        KEY_WIN_SOUNDS: "WinSounds",

        /**
         * The context key for background sounds.
         */
        KEY_BACKGROUND_SOUNDS: "BackgroundSounds",

        /**
         * The context key for orientation.
         */
        KEY_ORIENTATION: "Orientation",

        /**
         * The value for landscape orientation.
         */
        ORIENTATION_LANDSCAPE: "Landscape",

        /**
         * The value for portrait orientation.
         */
        ORIENTATION_PORTRAIT: "Portrait",
    };
}