module Zen.CasinoSystemAdapter {

    /**
     * Container for information returned by AutoPlay API on a "limit check" or other reason for cancellation
     */
    export class AutoPlayCancel {
        
        /**
         * The reason for stopping autoplay
         */
        public cancelReason: string;

        /**
         * Message text to display if a limit was reached
         */
        public message: string;
    }
}