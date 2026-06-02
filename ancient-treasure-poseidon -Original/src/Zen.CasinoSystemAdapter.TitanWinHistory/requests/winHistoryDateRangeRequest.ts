/// <reference path="../enums/winSummaryPeriod.ts" />
/// <reference path="BaseRequest.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Data manger request for win history based on date range
     */
    export class WinHistoryDateRangeRequest {

        /**
         * The progressive jackpot's game pay ID
         */
        public gamePayId: number;

        /**
         * The amount of time to request data for
         */
        public period: WinSummaryPeriod;
    }
}