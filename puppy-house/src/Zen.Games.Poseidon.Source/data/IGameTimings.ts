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
         * Extra delay to apply before starting the final win summary countup on spins
         * where a wild win multiplier popup has been shown. This lets the multiplier
         * finish its popup/zoom-down sequence before the win summary appears.
         */
        delayBeforeFinalWinSummaryAfterMultiplier: number;

        /**
         * The amount to delay for before beginning the retrigger award.
         */
        delayBeforeRetrigger: number;

        /**
         * The amount to delay for before beginning the multiplier popup.
         */
        delayBeforeMultiplier: number;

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

        /**
         * The minimum amount of time (in seconds) that the free spins summary
         * should remain visible before it can be dismissed by clicks/space.
         */
        freeSpinsSummaryMinDisplayTime: number;

        /**
         * When turbo is on: duration (seconds) for each cascade/insert symbol animation.
         * Use 0 for instant, or a small value (e.g. 0.05) for a slight snap.
         */
        turboCascadeSymbolDuration: number;

        /**
         * Delay (seconds) after blast/removal before starting cascade insert.
         * Used when not in turbo. Keeps a short pause between removal and new symbols.
         */
        delayAfterBlastBeforeInsert: number;

        /**
         * Delay (seconds) after blast/removal before starting cascade insert when turbo is on.
         * Set to 0 to remove the gap between blast and insert in turbo mode.
         */
        turboDelayAfterBlastBeforeInsert: number;
    }
}
