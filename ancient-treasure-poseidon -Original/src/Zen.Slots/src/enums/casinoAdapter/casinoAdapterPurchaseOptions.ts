module Zen.Slots {

    /**
     * Enumeration of purchase options that are valid options for RegulatoryData.PURCHASE_OPTION
     * These indicate if the feature is allowed on an environment, not if the purchase option has
     * actually been selected and enabled.
     * @deprecated Use "Zen.Slots.PUrchaseOptions"
     */
    export enum CasinoAdapterPurchaseOptions {
        /**
         * "Buy in" features
         */
        BUY = "buy",

        /**
         * Win Booster
         */
        BOOST = "boost",

        /**
         * Hyperspins
         */
        RESPIN = "respin",

        /**
         * Gamble
         */
        GAMBLE = "gamble"
    }
}