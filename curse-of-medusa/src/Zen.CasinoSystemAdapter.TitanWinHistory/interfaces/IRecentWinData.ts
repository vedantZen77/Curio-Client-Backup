/// <reference path="ICommonResponse.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface recent win history, as defined in Titan
     */
    export interface IRecentWinData extends ICommonResponse {

        /**
         * The jackpot number
         */
        jackpotNumber: number;

        /**
         * The time of the last win
         */
        winTime: Date;

        /**
         * The win amount
         */
        winAmount: number;
    }
}