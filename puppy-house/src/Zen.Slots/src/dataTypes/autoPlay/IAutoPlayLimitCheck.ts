module Zen.Slots {

    /**
     * Container for information returned by AutoPlay API on a "limit check"
     */
    export interface IAutoPlayLimitCheck {

        /**
         * Message text to display if a limit was reached
         */
        readonly messageText: string;
        
        /**
         * The reason for stopping autoplay
         */
        readonly limitReason: string;
        
        /**
         * TRUE if autoplay should continue
         */
        readonly continue: boolean;
    }
}