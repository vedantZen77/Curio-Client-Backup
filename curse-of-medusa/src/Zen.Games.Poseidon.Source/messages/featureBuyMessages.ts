module Game.FeatureBuy {

    /**
     * Feature Buy operations 
     */
    export enum Operations {

        /**
         * Posted to update the Feature Button to its correct state
         */
        DO_UPDATE_FEATURE_BUY_BUTTON = "Game.FeatureBuy.Operations.DO_UPDATE_FEATURE_BUY_BUTTON",

        /**
         * Triggers fade out of Feature Buy button following Feature Buy purchase.
         */
        DO_FADE_OUT_FEATURE_BUY_BUTTON = "Game.FeatureBuy.Operations.DO_FADE_OUT_FEATURE_BUY_BUTTON",

        /**
         * Triggers fade in of Feature Buy button during transition back to basegame.
         */
        DO_FADE_IN_FEATURE_BUY_BUTTON = "Game.FeatureBuy.Operations.DO_FADE_IN_FEATURE_BUY_BUTTON"
    }

}