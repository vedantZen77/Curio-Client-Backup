module Game.Countup {

    /**
     * Win presentation operations specific to counting up.
     */
    export enum Operations {

        /**
         * Post to clear the win amount.
         */
        DO_CLEAR_WIN_AMOUNT = "Game.Countup.Operations.DO_CLEAR_WIN_AMOUNT",

        /**
         * Post to start a countup during one of the feature summary screens.
         * Parcel must match the shape of {@link Zen.Slots.IRichCountupStartData}.
         */
        DO_START_SUMMARY_COUNTUP = "Game.Countup.Operations.DO_START_SUMMARY_COUNTUP",
    }

    /**
     * Win presentation notifications specific to counting up.
     */
    export enum Notifications {

        /**
         * Sent when the countup is starting to revert from its tier effects.
         */
        ON_TIER_RESET_STARTED = "Game.Countup.Notifications.ON_TIER_RESET_STARTED",

        /**
         * Sent when the countup has finished reverting from its tier effects.
         */
        ON_TIER_RESET_COMPLETED = "Game.Countup.Notifications.ON_TIER_RESET_COMPLETED",

        /**
         * Sent when the rich countup's linger, after the countup, has completed.
         */
        ON_LINGER_COMPLETED = "Game.Countup.Notifications.ON_LINGER_COMPLETED",
    }
}