namespace Zen.Slots.Jackpot {

    /**
     * The messages used by the JackpotComponent.
     */
    export enum JackpotMessages {

        /**
         * The message the jackpot listens to to start the jackpot reveal presentation.
         * Expects an IJackpotAward parcel.
         */
        START_JACKPOT = "START_JACKPOT",

        /**
         * Sent when all the token award animations have completed.
         */
        TOKENS_AWARDED = "TOKENS_AWARDED",

        /**
         * Received when an external reveal sequence has completed.
         * This allows the jackpot to proceed with the sequence.
         */
        REVEAL_COMPLETED = "REVEAL_COMPLETED",

        /**
         * Sent with the formatted text win amount when the jackpot award should be shown.
         */
        SHOW_JACKPOT_AWARD = "SHOW_JACKPOT_AWARD",

        /**
         * The message the jackpot sends when it is done with the jackpot reveal presentation.
         */
        JACKPOT_COMPLETED = "JACKPOT_COMPLETED",

        /**
         * The message the jackpot sends when it is done with all animations in the sequence.
         */
        JACKPOT_SEQUENCE_COMPLETED = "JACKPOT_SEQUENCE_COMPLETED",

        /**
         * The message the jackpot receives when its context needs to be reported to the rest of the game.
         */
        REQUEST_JACKPOT_CONTEXT = "REQUEST_JACKPOT_CONTEXT",

        /**
         * The message the jackpot sends to report its context to the rest of the game.
         */
        REPORT_JACKPOT_CONTEXT = "REPORT_JACKPOT_CONTEXT",

        /**
         * The message the jackpot receives when its context should be set to a new state.
         * Use this to start where you left off on feature transition.
         * Expects an IJackpotContext parcel. Send nothing to reset to defaults.
         */
        SET_JACKPOT_CONTEXT = "SET_JACKPOT_CONTEXT"
    }
}