/// <reference path="ICommonResponse.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface for win summary, as defined in Titan
     */
    export interface IWinSummaryData extends ICommonResponse {

        /**
         * The instance ID of the most recent win for this jackpot.
         */
        lastJackpotNumber: number;

        /**
         * The number of wins for this jackpot for the requested period.
         */
        winCount: number;

        /**
         * The average amount won for this jackpot for the requested period.
         */
        avgWinAmount: number;

        /**
         * The average time between wins (in seconds) for this jackpot for the requested period.
         * This value will be zero (0) when the jackpot has either not been won or only won once.
         */
        avgWinTime: number;

        /**
         * The maximum amount won for this jackpot for the requested period.
         */
        maxWinAmount: number;

        /**
         * The total amount won for this jackpot for the requested period.
         */
        totalWinAmount: number;
    }
}