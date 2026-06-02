module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Interface for API response
     */
    export abstract class BaseResponse {

        /**
         * Message to send when the response is received and processed.
         * Handled internally by the win history provider
         */
        public abstract readonly messageOnReceipt: string;
    }
}