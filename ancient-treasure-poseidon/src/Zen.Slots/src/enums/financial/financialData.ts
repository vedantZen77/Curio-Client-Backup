module Zen.Slots {

    /**
     * Enumeration of data keys related to general financial data that can be requested from the
     * game service adapter or set within the casino system adapter
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.FinancialData.BALANCE );
     */
    export enum FinancialData {
        /**
         * The current player balance
         * @type {number}
         */
        BALANCE = "Financial.Balance",

        /**
         * The player balance that was automatically cashed in due to an overflow
         * @type {number}
         */
        AUTO_CASHED_IN_BALANCE = "Financial.AutoCashedInBalance",

        /**
         * The current player loyalty
         * @type {number}
         */
        LOYALTY = "Financial.Loyalty",

        /**
         * The final balance as provided in the packet. In certain environments
         * this might not be the actual balance the player has
         * @type {number}
         */
        BALANCE_PACKET = "Financial.BalancePacket",
    }
}