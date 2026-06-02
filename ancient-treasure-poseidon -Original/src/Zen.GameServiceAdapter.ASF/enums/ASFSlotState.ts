module Zen.GameServiceAdapter {

    /**
     * Enumeration of slot states, as defined internally by ASF
     */
    export enum ASFSlotState {

        /**
         * Player is about to make a normal base game spin
         */
        NORMAL_SPINMODE = 0,

        /**
         * Player has just started free spins
         */
        STARTING_FREESPIN_MODE = 1,

        /**
         * Player is currently in the middle of free spins
         */
        FREESPIN_MODE = 2,

        /**
         * Player has just completed free spins
         */
        FREESPIN_MODE_COMPLETE = 3,
    }
}
