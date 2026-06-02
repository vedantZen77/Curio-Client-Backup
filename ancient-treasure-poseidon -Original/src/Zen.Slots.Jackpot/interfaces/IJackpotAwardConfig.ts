namespace Zen.Slots.Jackpot {

    /**
     * Configuration for the jackpot award presentation
     */
    export interface IJackpotAwardConfig {

        /**
         * The delay before the jackpot award screen is removed.
         * If this is not set, the screen will be removed as soon as it finishes animating.
         */
        awardScreenLingerTime?: number;

        /**
         * The name of the animation component that displays the reveal or anticipation to the award.
         * If this is not set, it is assumed an external component will handle the award reveal/bonus feature.
         */
        revealAnimatorName?: string;

        /**
         * The name of the animation component that displays the final jackpot award screen.
         */
        awardAnimatorName: string;

        /**
         * The name of the asset set that contains the jackpot award assets.
         * If this is not set, it's assumed the assets will have been loaded before they are needed.
         */
        assetSetName?: string;

        /**
         * The duration of the fade out of the reveal animator after the award is shown
         */
        revealFadeOutDuration?: number;

        /**
         * The duration of the fade out of the award animator after the award is shown
         */
        awardFadeOutDuration?: number;
    }
}