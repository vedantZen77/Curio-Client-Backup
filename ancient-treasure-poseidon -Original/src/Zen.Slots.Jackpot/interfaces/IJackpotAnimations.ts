namespace Zen.Slots.Jackpot {

    /**
     * Configuration for the animation names to be used by this component
     */
    export interface IJackpotAnimations {

        /**
         * The prefix to the animation played when the jackpot tier grows
         * The index for the tier will be appended as "Prefix_Tier"
         */
        growAnimationPrefix?: string;

        /**
         * The prefix to the animation played when the jackpot tier is set directly
         * The index for the tier will be appended as "Prefix_Tier"
         */
        tierAnimationPrefix?: string;

        /**
         * The name for the animation played when a token is deposited into the pot
         * If you have randomized deposits enabled, set as "Name_RandomIndex"
         */
        depositAnimationName?: string;

        /**
         * The name for the animation played when the pot has been triggered to win
         */
        triggerAnimationName?: string;

        /**
         * The name for the animation played on the pot just before the award reveal sequence begins
         */
        unlockAnimationName?: string;

        /**
         * The prefix to the animation played to reveal which jackpot award has been won
         * Set as "Prefix_AwardID", or if randomized anims are enabled "Prefix_AwardID_RandomID"
         */
        revealPrefix?: string;

        /**
         * The name for the animation played to remove the reveal animator when the award has been shown
         */
        revealOutro?: string;

        /**
         * The prefix to the animation displaying the awarded jackpot prize
         * The awarded jackpot is appended as "Prefix_JackpotID"
         */
        awardPrefix?: string;

        /**
         * The name for the animation played after the award has been shown for the defined duration
         */
        awardOutro?: string;

        /**
         * The name for the animation played after the tease is played, but the jackpot is not won
         */
        teaseOutro?: string;

        /**
         * The name for the animation set to call to clear all tracks on the pot to fully reset the animator
         */
        clearAll?: string;
    }
}