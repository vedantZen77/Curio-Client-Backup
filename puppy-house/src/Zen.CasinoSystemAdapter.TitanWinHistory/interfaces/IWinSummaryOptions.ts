/// <reference path="ICommonOptions.ts" />
/// <reference path="../enums/winSummaryPeriod.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface for win summary request options, as defined in Titan
     */
    export interface IWinSummaryOptions extends ICommonOptions {
        /**
         * The period over which to summarise the results per progressive jackpot. E.g. 1W, 2W, 1M, 3M, 6M, 1Y, 2Y
         */
        period?: WinSummaryPeriod;
    }
}