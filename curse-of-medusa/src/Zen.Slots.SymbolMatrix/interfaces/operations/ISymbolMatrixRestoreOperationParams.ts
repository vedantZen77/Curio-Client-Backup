module Zen.Slots {

    /**
     * Parameters for a RESTORE_MATRIX operation.
     */
    export interface ISymbolMatrixRestoreOperationParams {

        /**
         * The target reel stops.
         */
        reelStops?: number[];

        /**
         * The vis area symbols 
         */
        symbolList?: string[];

        /**
         * If set to true, symbols within the non-destructive resolution buffer (resolution->visarea) will also
         * be forcibly updated.
         */
        updateResolutionBuffer?: boolean;
    }
}