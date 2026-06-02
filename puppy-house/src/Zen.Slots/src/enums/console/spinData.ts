module Zen.Console {

    /**
     * Enumeration of data keys related to the spin sequence
     */
    export enum SpinData {

        /**
         * Get the amount of time that has elapsed since the spin started
         */
        SPIN_TIME_ELAPSED = "SpinData.SpinTimeElapsed",

        /**
         * TRUE if the reels are actually moving, which is defined as the time
         * between SPIN_START and SPIN_STOP
         */
        IN_MOTION = "SpinData.InMotion",

        /**
         * TRUE if a spin can take take place, 
         * FALSE while the reels are spinning/during win presentations.
         */
        CAN_START_SPIN = "SpinData.CanStartSpin",
    }
}