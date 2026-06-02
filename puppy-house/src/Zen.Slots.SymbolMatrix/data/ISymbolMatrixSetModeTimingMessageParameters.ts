module Zen.Slots {
    /**
     * Represents message parameters for dynamically changing symbol matrix animator clock timings.
     */
    export interface ISymbolMatrixSetModeTimingMessageParameters {
        /**
         * The timing for this particular group/reel, or a collection of all group timings.
         */
        timings: number | number[];

        /**
         * (Optional) The mode to set the timings for. Will use the current mode if not provided.
         */
        mode?: string;

        /**
         * (Optional) The phase to set the timings for. Will use the current phase if not provided.
         */
        phase?: string;
    }
}