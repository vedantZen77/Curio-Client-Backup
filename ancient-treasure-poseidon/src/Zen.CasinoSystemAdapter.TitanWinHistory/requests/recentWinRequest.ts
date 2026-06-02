/// <reference path="BaseRequest.ts" />
/// <reference path="../interfaces/IRecentWinOptions.ts" />
/// <reference path="../responses/recentWinCollectionResponse.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * API request for recent win history
     */
    export class RecentWinRequest extends BaseRequest implements IRecentWinOptions {
        /**
         * (Optional) The number of wins to return
         */
        public limit?: number;

        /**
         * Make the Titan API call, return the Promise it creates
         * @param winHistoryApi The Titan interface for Win History API
         * @param callback Callback function upon receipt of the Promise
         */
        public makeRequest( winHistoryApi: any, callback: Function ): void {
            let requestPromise: Promise<IRecentWinData[]> = winHistoryApi.fetchRecentWins( this );
            requestPromise.then( this.generateResponse.bind( this, callback ) );
        }

        /**
         * Clones the current request
         */
        public cloneRequest(): RecentWinRequest {
            let clone = new RecentWinRequest();
            clone.progressiveId = this.progressiveId;
            clone.gamePayId = this.gamePayId;
            clone.limit = this.limit;
            return clone;
        }

        /**
         * Generate the response and call the callback
         */
        private generateResponse( callback: Function, response: IRecentWinData[] ): void {
            let collection: RecentWinCollectionResponse = new RecentWinCollectionResponse( this );
            collection.responses = response;
            callback( collection );
        }
    }
}