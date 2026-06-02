module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Generic interface for Titan API request options
     */
    // tslint:disable-next-line: no-empty-interface
    export interface ICommonOptions {
        /**
         * The pots (identified by Game Play Id) to include in the result set.
         * This parameter can be provided multiple times.
         * When omitted, all jackpots will be included.
         */
        progressiveId?: number;

        /**
         * The jackpots (identified by Game Play Id) to include in the result set.
         * This parameter can be provided multiple times.
         * When omitted, all jackpots will be included.
         */
        gamePayId?: number[];

        /**
         * The number of seconds to wait for a response before timing out and returning an empty response.
         */
        timeout?: number;
    }
}