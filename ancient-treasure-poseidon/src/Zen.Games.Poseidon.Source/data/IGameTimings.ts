module Game {

    /**
     * Globally accessible game timings configured in the game data config.
     */
    export interface IGameTimings {

        /**
         * The delay in seconds before showing the free games offer completion dialog.
         */
        freeGameOfferCompleteDelay: number;

        /**
         * The delay after a win in auto spin scenarios.
         */
        winHoldTime: number;

        /**
         * The delay after a big win in auto spin scenarios.
         */
        bigWinHoldTime: number;

        /**
         * The delay after a non-win in auto spin scenarios.
         */
        nonWinHoldTime: number;

        /**
         * The delay after a win in free spins.
         */
        freeSpinsWinHoldTime: number;

        /**
         * The delay after a non-win in free spins.
         */
        freeSpinsNonWinHoldTime: number;

        /**
         * The amount of extra time to add to spins.
         */
        spinTimePadding: number;

        /**
         * The amount of extra time to add to quick spins.
         */
        quickSpinTimePadding: number;

        /**
         * The amount of extra time to add to turbo spins.
         */
        turboSpinTimePadding: number;

        /**
         * The amount to delay for before highlighting winning symbols on the initial land.
         */
        delayBeforeInitialWinPresentation: number;

        /**
         * The amount to delay for before highlighting winning symbols after each cascade.
         */
        delayBeforeCascadeWinPresentation: number;

        /**
         * The amount to delay for before beginning the countup when the final cascade resolves.
         */
        delayBeforeFinalCascadeCountup: number;

        /**
         * The amount to delay for before beginning the retrigger award.
         */
        delayBeforeRetrigger: number;

        /**
         * The duration the trigger sequence should be presented for before transiting to free spins.
         */
        triggerPresentationDuration: number;

        /**
         * The delay before the transition to base game from free spins should begin.
         */
        transitionToBaseDelay: number;

        /**
         * The delay before the transition into the pick bonus should begin.
         */
        transitionToPickBonusDelay: number;

        /**
         * The delay before the transition out of the pick bonus should begin.
         */
        transitionFromPickBonusDelay: number;

        /**
         * The delay to apply before the "click anywhere to continue" text should fade in during a feature summary.
         */
        summaryTextDelay: number;

        /**
         * The delay to hold before starting the jackpot presentation when it's successfully triggered.
         */
        delayBeforeJackpot: number;
    }
}
