module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Generic interface for Titan API response
     */
    // tslint:disable-next-line: no-empty-interface
    export interface ICommonResponse {
        /**
         * The ID of the progressive jackpot. This value is the same across all games contributing
         * to this progressive jackpot.
         */
        progressiveId: number;

        /**
         * The payout ID for the jackpot. For games with multiple gamePayIds for the same progressiveId
         *  only one entry will be returned per progressiveId.
         */
        gamePayId: number;

        /**
         * The currency code of the win value. The code is in ISO 4217 format.
         */
        currencyIsoCode: string;
    }
}