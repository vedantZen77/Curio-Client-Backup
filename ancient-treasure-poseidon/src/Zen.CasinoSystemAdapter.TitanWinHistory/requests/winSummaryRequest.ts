/// <reference path="../enums/winSummaryPeriod.ts" />
/// <reference path="BaseRequest.ts" />
/// <reference path="../interfaces/IWinSummaryOptions.ts" />
/// <reference path="../responses/winSummaryCollectionResponse.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * API request for win summary
     */
    export class WinSummaryRequest extends BaseRequest implements IWinSummaryOptions{
        /**
         * (Optional) The number of wins to return
         */
        public period?: WinSummaryPeriod;

        /**
         * Make the Titan API call, return the Promise it creates
         * @param winHistoryApi The Titan interface for Win History API
         * @param callback Callback function upon receipt of the Promise
         */
        public makeRequest( winHistoryApi: any, callback: Function ): void {
            let requestPromise: Promise<IWinSummaryData[]> = winHistoryApi.fetchWinSummary( this );
            requestPromise.then( this.generateResponse.bind( this, callback ) );
        }

        /**
         * Clones the current request
         */
        public cloneRequest(): WinSummaryRequest {
            let clone = new WinSummaryRequest();
            clone.progressiveId = this.progressiveId;
            clone.gamePayId = this.gamePayId;
            clone.period = this.period;
            return clone;
        }

        /**
         * Generate the response and call the callback
         */
        private generateResponse( callback: Function, response: IWinSummaryData[] ): void {
            let collection: WinSummaryCollectionResponse = new WinSummaryCollectionResponse( this );
            collection.responses = response;
            callback( collection );
        }
    }
}