module Zen.Slots {

    /**
     * Parameters for SYNC_REELS SymbolMatrix operation.
     */
    export interface ISymbolMatrixSyncOperationParams {

        /**
         * Individual entries that describe a reel syncing to another.
         */
        syncEntries: ISymbolMatrixReelSyncEntry[];
    }
}