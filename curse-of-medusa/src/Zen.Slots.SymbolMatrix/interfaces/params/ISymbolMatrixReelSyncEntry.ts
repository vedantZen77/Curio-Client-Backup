module Zen.Slots {

    /**
     * Provides information of single reel sync.
     */
    export interface ISymbolMatrixReelSyncEntry {

        /**
         * The index of the reel that should be synced to the index supplied by `reelIndexToSyncTo`
         */
        reelIndex: number;

        /**
         * The reel index of the reel to be synced to.
         */
        reelIndexToSyncTo: number;
    }
}