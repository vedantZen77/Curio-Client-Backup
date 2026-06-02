module Zen.Slots {

    /**
     * Enumeration of financial messages, mostly sent/received by ASF
     */
    export enum FinancialMessage {

        /**
         * Decrease the current bet
         */
        BET_DECREASE = "FinancialMessage.DecreaseBet",

        /**
         * Increase the current bet
         */
        BET_INCREASE = "FinancialMessage.IncreaseBet",

        /**
         * Set the bet the maximum available bet
         */
        SET_MAX_BET = "FinancialMessage.SetMaxBet",

        /**
         * The current bet has changed
         */
        BET_CHANGED = "FinancialMessage.BetChanged",

        /**
         * The current side bet has changed
         */
        SIDE_BET_CHANGED = "FinancialMessage.SideBetChanged",

        /**
         * The selected choice (from the available purchase options) has changed
         */
        SELECTED_PURCHASE_OPTION_CHANGED = "FinancialMessage.SelectedPurchaseOptionChanged",

        /**
         * Validates the current bet, correcting it as needed. Should only be called
         * once BetData.IS_BET_VALID is checked and returned FALSE.
         */
        VALIDATE_BET = "FinancialMessage.ValidateBet",

        /**
         * Message to actually check the bet bounds. Technically game level, but here for consistency's sake
         */
        CHECK_BET_BOUNDS = "CHECK_BET_BOUNDS",

        /**
         * Adjust the internal balance
         */
        ADJUST_BALANCE = "FinancialMessage.AdjustBalance",

        /**
         * Message sent to update the console credits text.
         */
        SET_CONSOLE_CREDITS_TEXT = "SET_CONSOLE_CREDITS_TEXT",

        /**
         * Message sent to update the console win text.
         */
        SET_CONSOLE_WIN_TEXT = "SET_CONSOLE_WIN_TEXT",

        /**
         * Message sent to update the console win title.
         */
        SET_CONSOLE_WIN_TITLE = "SET_CONSOLE_WIN_TITLE",

        /**
         * Message sent to update the console win title.
         */
        SET_CONSOLE_WIN_TITLE_TO_WIN = "SET_CONSOLE_WIN_TITLE_TO_WIN",

        /**
         * Message sent to update the console win title.
         */
        SET_CONSOLE_WIN_TITLE_TO_TOTAL_WIN = "SET_CONSOLE_WIN_TITLE_TO_TOTAL_WIN",

        /**
         * Message sent to update the free spins total win text.
         */
        SET_FREE_SPINS_TOTAL_WIN_TEXT = "SET_FREE_SPINS_TOTAL_WIN_TEXT",

        /**
         * Update the final balance, as provided by packet response
         */
        SHOW_PACKET_BALANCE = "Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE",
    }
}