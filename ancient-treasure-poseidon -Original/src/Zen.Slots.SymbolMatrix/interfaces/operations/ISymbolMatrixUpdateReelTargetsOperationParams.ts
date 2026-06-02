module Zen.Slots {

    /**
     * Parameters for a UPDATE_REEL_TARGETS operation.
     */
    export interface ISymbolMatrixUpdateReelTargetsOperationParams {

        /**
         * The reel stops for each reel to land on.
         */
        reelStops: number[];

        /**
         * A single dimensional list of the result symbols.
         */
        symbolList: string[];

        /**
         * Name of animator prefix used to set reel stop positions.
         */
        animatorNamePrefix?: string;
    }

}