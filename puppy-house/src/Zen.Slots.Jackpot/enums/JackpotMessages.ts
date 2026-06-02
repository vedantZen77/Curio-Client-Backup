namespace Zen.Slots.Jackpot {
  /**
   * Enum representing messages used by the JackpotComponent.
   */
  export enum JackpotMessages {
    /** Message to start the jackpot reveal presentation. Expects an IJackpotAward parcel. */
    START_JACKPOT = "START_JACKPOT",

    /** Sent when all token award animations have completed. */
    TOKENS_AWARDED = "TOKENS_AWARDED",

    /** Received when an external reveal sequence completes, allowing jackpot to continue. */
    REVEAL_COMPLETED = "REVEAL_COMPLETED",

    /** Sent with formatted win amount to show the jackpot award. */
    SHOW_JACKPOT_AWARD = "SHOW_JACKPOT_AWARD",

    /** Sent when jackpot reveal presentation is done. */
    JACKPOT_COMPLETED = "JACKPOT_COMPLETED",

    /** Sent when all animations in the jackpot sequence are done. */
    JACKPOT_SEQUENCE_COMPLETED = "JACKPOT_SEQUENCE_COMPLETED",

    /** Received when jackpot context needs to be reported to the game. */
    REQUEST_JACKPOT_CONTEXT = "REQUEST_JACKPOT_CONTEXT",

    /** Sent to report jackpot context to the game. */
    REPORT_JACKPOT_CONTEXT = "REPORT_JACKPOT_CONTEXT",

    /**
     * Received to set the jackpot context to a new state.
     * Use for feature transitions or to reset (send nothing to reset).
     * Expects an IJackpotContext parcel.
     */
    SET_JACKPOT_CONTEXT = "SET_JACKPOT_CONTEXT",
  }
}
