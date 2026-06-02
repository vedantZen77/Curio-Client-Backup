/// <reference path="ICommonOptions.ts" />

module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface for recent win request options, as defined in Titan
     */
    export interface IRecentWinOptions extends ICommonOptions {

        /**
         * The max number of results to return
         */
        limit?: number;
    }
}