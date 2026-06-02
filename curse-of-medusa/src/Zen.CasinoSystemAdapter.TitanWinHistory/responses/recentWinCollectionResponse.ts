/// <reference path="BaseResponse.ts" />
/// <reference path="../interfaces/IRecentWinData.ts" />
/// <reference path="../enums/winHistoryMessages.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * API response for recent win history
     */
    export class RecentWinCollectionResponse implements BaseResponse {

        /**
         * Message to send when response is received and parsed
         */
        public readonly messageOnReceipt: string = WinHistoryMessage.INTERNAL_RECENT_WIN_RESPONSE;

        /**
         * The request object
         */
        public request: RecentWinRequest;

        /**
         * Array of results
         */
        public responses: IRecentWinData[];

        /**
         * Creates the response object
         * @param request The request being made
         */
        public constructor( request: RecentWinRequest ) {
            this.request = request;
        }
    }
}