module Zen.CasinoSystemAdapter {

    /**
     * Titan interface for "mega win" presentation". No further documentation is provided
     */
    export interface IMegaWinSummaryDetails {
        /**
         * Whether or not the dialog should try to show a banking option. If false, a help option will be shown, if available.
         */
        hasBanking: boolean;

        /**
         * The total win. This should already be formatted as a string into the correct currency.
         */
        totalBalanceAmount: string;

        /**
         * The amount moved into the cashed-in account. This should already be formatted as a string into the correct currency.
         */
        cashedInAmount: string;
        
        /**
         * The amount left in the player's current account. This should already be formatted as a string into the correct currency.
         */
        remainingBalanceAmount: string;
    }
}