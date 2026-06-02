/// <reference path="BaseResponse.ts" />
/// <reference path="../interfaces/IWinSummaryData.ts" />
/// <reference path="../enums/winHistoryMessages.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * API response for recent win history
     */
    export class WinSummaryCollectionResponse implements BaseResponse {

        /**
         * Message to send when response is received and parsed
         */
        public readonly messageOnReceipt: string = WinHistoryMessage.INTERNAL_WIN_SUMMARY_RESPONSE;

        /**
         * The request object
         */
        public request: WinSummaryRequest;

        /**
         * Array of results
         */
        public responses: IWinSummaryData[];

        /**
         * Creates the response object
         * @param request The request being made
         */
        public constructor( request: WinSummaryRequest ) {
            this.request = request;
        }
    }
}