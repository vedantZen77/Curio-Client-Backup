module Zen.Slots {

    /**
     * Defines game properties.
     */
    export enum WinPresentationData {

        /**
         * The running win.
         * @type {number}
         */
        RUNNING_WIN = "WinPresentation.RunningWin",

        /**
         * The running total win.
         * @type {number}
         */
        RUNNING_TOTAL_WIN = "WinPresentation.RunningTotalWin",

        /**
         * TRUE if win presentation is currently active
         * @type {boolean}
         */
        WIN_PRESENTATION_ACTIVE = "WinPresentation.Active",

        /**
         * Indicates what the current win presentation phase is. If no win presentation is active, this is "undefined"
         * @type {string}
         */
        WIN_PRESENTATION_PHASE = "WinPresentation.Phase",

        /**
         * Indicates how the win presentation was interrupted
         * @type {string}
         */
        WIN_PRESENTATION_INTERRUPT = "WinPresentation.Interrupt",

        /**
         * TRUE if count up is currently active
         * @type {boolean}
         */
        COUNT_UP_ACTIVE = "WinPresentation.CountUpActive",

        /**
         * The win presentation configuration, as provided in gameData.json
         */
        WIN_PRESENTATION_CONFIG = "SlotGame:WIN_PRESENTATION_CONFIG",

        /**
         * The SHOWN win amount, used by free spins to get the win amount deltas correct
         */
        WIN_AMOUNT_SHOWN = "WinPresentation.WinAmountShown",

        /**
         * When TRUE, big win banners should be suppressed during forced turbo
         * spins triggered by holding the Space key. This allows held-turbo
         * to behave like a pure fast mode that only shows the win value,
         * while normal/toggled turbo still shows big win banners.
         */
        SKIP_BIGWIN_DURING_FORCED_TURBO = "WinPresentation.SkipBigWinDuringForcedTurbo",

        /**
         * When TRUE, the player released the key during the big win grace period;
         * big win and win value stay on screen until spin or click. Used so
         * SCRIM_CLICKED can trigger fade-out (click-to-dismiss) when not in turbo/forced.
         */
        BIG_WIN_GRACE_PERIOD_RELEASED = "WinPresentation.BigWinGracePeriodReleased",
    }
}