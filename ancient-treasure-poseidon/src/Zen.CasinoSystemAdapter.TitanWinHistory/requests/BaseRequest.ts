/// <reference path="../winHistoryConfiguration.ts" />
/// <reference path="../enums/winHistoryMessages.ts" />
/// <reference path="../interfaces/ICommonOptions.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface for API requests
     */
    export abstract class BaseRequest implements ICommonOptions {
        /**
         * The pots (identified by Game Play Id) to include in the result set.
         * This parameter can be provided multiple times.
         * When omitted, all jackpots will be included.
         */
       public progressiveId?: number;

        /**
         * The jackpots (identified by Game Play Id) to include in the result set.
         * This parameter can be provided multiple times.
         * When omitted, all jackpots will be included.
         */
        public gamePayId?: number[];

        /**
         * Make the Titan API call, return the Promise it creates
         * @param winHistoryApi The Titan interface for Win History API
         * @param callback Callback function upon receipt of the Promise
         */
        public abstract makeRequest( winHistoryApi: any, callback: Function ): void;

        /**
         * Clones the current request
         */
        public abstract cloneRequest(): BaseRequest;
    }
}