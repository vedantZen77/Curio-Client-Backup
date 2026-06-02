module Zen.Slots {

    /**
     * Enumeration of messages specific to win presentation
     */
    export enum WinPresentationMessage {

        /**
         * Rich count up has begun
         * @type {Zen.Slots.IRichCountupStartData} The count up information
         */
        COUNT_UP_START = "WinPresentation.StartCountUp",

        /**
         * Rich count up has completed. This is when it reaches the maximum value, not when it's OK to continue
         */
        COUNT_UP_COMPLETE = "WinPresentation.CountUpComplete",

        /**
         * Rich count up is done. This is after any imposed delay as part of the final value presentation
         */
        COUNT_UP_DONE = "WinPresentation.CountUpDone",

        /**
         * Rich count up has been interrupted
         */
        COUNT_UP_INTERRUPTED = "WinPresentation.CountUpInterrupted",

        /**
         * Remove win presentation and reset all the symbols
         */
        WIN_PRESENTATION_CLEAR = "WinPresentation.Clear",

        /**
         * Update the win amount in the console. The parcel is the current win amount for the spin.
         * @type {number}
         */
        WIN_PRESENTATION_UPDATE_WIN = "WinPresentation.UpdateWin",

        /**
         * Update the win amount in the console. The parcel is the delta amount from the last win.
         * @type {number}
         */
        WIN_PRESENTATION_INCREMENT_WIN = "WinPresentation.UpdateWinIncremental",

        /**
         * Win presentation scrim was either clicked or tapped by user
         */
        WIN_PRESENTATION_USER_INTERRUPT = "WinPresentation.UserInterrupt",

        /**
         * Win presentation scrim is active
         */
        WIN_PRESENTATION_SCRIM_ACTIVE = "WinPresentation.ScrimActive",

        /**
         * Win presentation scrim is inactive
         */
        WIN_PRESENTATION_SCRIM_INACTIVE = "WinPresentation.ScrimInactive",

        /**
         * Win sequence has been interrupted
         * @type {string} The source of the interrupt
         */
        WIN_INTERRUPT = "WinPresentation.Interrupt",

        /**
         * Analyze the win sequence, changing its type if needed.
         * This message call MUST BE PRIORITY, and the parcel is the win sequence in question
         */
        ANALYZE_WIN_SEQUENCE = "Zen.Slots.WinPresentationMessage.ANALYZE_WIN_SEQUENCE",

        /**
         * Posted to show ways win display with pay and symbol info
         */
        SHOW_WAYS_PAY_INFO = "Zen.Slots.WinPresentationMessage.SHOW_WAYS_PAY_INFO",
    }
}