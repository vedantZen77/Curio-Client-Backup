module Zen.Console {

    /**
     * Enumeration of keys related to the reel spin timings
     */
    export enum SpinTiming {

        /**
         * The time the spin actually started
         */
        TIME_START = "START",

        /**
         * The time the packet is received
         */
        TIME_PACKET = "PACKET",

        /**
         * The time the spin sequence is actually ready to stop
         */
        TIME_READY = "READY",

        /**
         * The time the spin sequence begins waiting
         */
        TIME_WAIT = "WAIT",

        /**
         * The time the spin actually begun
         */
        TIME_STOP_BEGUN = "STOP_BEGUN",

        /**
         * The time the spin actually stopped
         */
        TIME_STOP = "STOP",
    }
}