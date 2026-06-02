module Zen.Slots {

    /**
     * Message IDs for autoplay messages
     */
    export enum AutoPlayMessage {

        /**
         * Message to configure autoplay. Will either actually start autoplay or open the "custom" panel
         */
        CONFIGURE = "AutoPlay.Configure",

        /**
         * Message to start autoplay. Parcel is the number of spins or "until stop" (-1)
         */
        START = "AutoPlay.Start",

        /**
         * Message to stop autoplay.
         */
        STOP = "AutoPlay.Stop",

        /**
         * Message sent by the casino system to indicate autoplay should be interrupted
         */
        INTERRUPT = "AutoPlay.Interrupt",

        /**
         * Used to indicate that autoplay limit check was hit.
         */
        LIMIT_CHECK_HIT = "Zen.Slots.AutoPlayMessage.LIMIT_CHECK_HIT",

        /**
         * Used to indicate that autoplay is complete.
         */
        COMPLETE = "Zen.Slots.AutoPlayMessage.COMPLETE",
    }
}