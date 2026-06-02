module Game.WinPresentation {

    /**
     * Top-level win presentation operations.
     */
    export enum Operations {

        /**
         * Start the win presentation. Parcel is the spin result.
         * @type {Zen.Slots.ISpinResult}
         */
        DO_START_PRESENTATION = "Game.WinPresentation.Operations.DO_START_PRESENTATION",

        /**
         * Forcibly clears out all active win presentation.
         */
        DO_CLEAR_PRESENTATION = "Game.WinPresentation.Operations.DO_CLEAR_PRESENTATION",
    }

    /**
     * Top-level win presentation notifications.
     */
    export enum Notifications {

        /**
         * Win presentation count up has completed.
         */
        ON_COUNT_UP_COMPLETE = "Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE",

        /**
         * Win presentation has completed fully.
         */
        ON_PRESENTATION_COMPLETED = "Game.WinPresentation.Notifications.ON_PRESENTATION_COMPLETED",

        /**
         * The win presentation summary is starting.
         */
        ON_SUMMARY_STARTED = "Game.WinPresentation.Notifications.ON_SUMMARY_STARTED",

        /**
         * The win presentation summary is finished.
         */
        ON_SUMMARY_COMPLETED = "Game.WinPresentation.Notifications.ON_SUMMARY_COMPLETED",

        /**
         * The win presentation line cycling is starting.
         */
        ON_WIN_CYCLE_STARTED = "Game.WinPresentation.Notifications.ON_WIN_CYCLE_STARTED",

        /**
         * The win presentation line cycling is finished.
         */
        ON_WIN_CYCLE_COMPLETED = "Game.WinPresentation.Notifications.ON_WIN_CYCLE_COMPLETED",

        /**
         * The win presentation trigger cycling is starting.
         */
        ON_TRIGGER_CYCLE_STARTED = "Game.WinPresentation.Notifications.ON_TRIGGER_CYCLE_STARTED",

        /**
         * The win presentation trigger cycling is finished.
         */
        ON_TRIGGER_CYCLE_COMPLETED = "Game.WinPresentation.Notifications.ON_TRIGGER_CYCLE_COMPLETED",
    }
}