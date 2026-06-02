module Zen.Slots.SymbolMatrixMode.Messages {
    /**
     * Operations on symbol matrix modes
     */
    export enum Operations {
        /**
         * Dynamically update the timings for current mode and phase. Parcel should be an array of timing numbers, one per animator/reel.
         */
        DO_SET_MODE_TIMES = "Zen.Slots.SymbolMatrixMode.Messages.Operations.DO_SET_MODE_TIMES"
    }
}