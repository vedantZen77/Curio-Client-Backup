module Game.General {

    /**
     * Game-specific data properties specific to analytics tracking
     */
    export enum AnalyticsData {
        /**
         * Selected Feature Buy option.
         * "unavailable" – Bonus buy is not available at all
         * "natural" – Natural occurring trigger into the feature
         * "purchasestandard" – purchased free spins standard
         * "purchaseenhanced" – purchased free spins enhanced
         * "purchasejackpotpick" – purchased jackpot pick
         * "unknown" – unknown feature buy option
         */
        ANALYTICS_FEATURE_BUY_OPTION = "Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_OPTION",

        /**
         * Whether the bet was interacted with in any way during a feature buy
         */
        ANALYTICS_FEATURE_BUY_BET_INTERACTED = "Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_BET_INTERACTED",

        /**
         * Whether the bet changed in a feature buy
         * "same" | "increased" | "decreased"
         */
        ANALYTICS_FEATURE_BUY_BET_CHANGED = "Game.General.AnalyticsData.ANALYTICS_FEATURE_BUY_BET_CHANGED",
    }
}
