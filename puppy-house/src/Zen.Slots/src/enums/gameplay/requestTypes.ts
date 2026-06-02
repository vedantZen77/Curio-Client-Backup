module Zen.Slots {

    /**
     * Request types made to the casino adapter. Used by GameplayRequest and Titan Native client.
     * 
     * *NOTE*: This does not factor in unwagered spins requests affected due to an active Free Game offer
     */
    export enum RequestType {
        /**
         * A standard wagered spin request
         */
        SPIN = "Spin",

        /**
         * A non-wagered spin request (i.e., free spin or feature respin)
         */
        FREE_SPIN = "FreeSpin",

        /**
         * Paid respin (a.k.a. "HyperSpins"). Similar to {RequestType.SPIN}, wagered but for a variable amount
         */
        PAID_RESPIN = "Respin",

        /**
         * Purchased feature buy in. Similar to {RequestType.SPIN}, wagered but for a variable amount
         */
        PURCHASED = "Purchased",

        /**
         * A non-wagered bonus pick selection
         */
        BONUS_PICK = "BonusPick",

        /**
         * A non-wagered free spins choice selection
         */
        FREE_SPINS_CHOICE = "FreeSpinsChoice",

        /**
         * SPECIAL CASE: Refreshing into a feature. Unwagered and not a "real" request, but necessary for Titan
         * to acknowledge the feature and do what it has to do to initialize state (call "allowImportantMessages").
         */
        FEATURE_REFRESH = "FeatureRefresh",
    }
}