module Zen.Slots {

    /**
     * Action parameters.
     */
    interface ISyncReelsActionParams {

        /**
         * Name of symbol matrix to act on.
         */
        matrixName: string;

        /**
         * An array of sync entries. If an empty array is supplied, no reels will be synced.
         */
        syncEntries: ISymbolMatrixReelSyncEntry[];
    }

    /**
     * An action which declares which reels will be in sync, if any. If an empty array is supplied, no reels will sync.
     */
    export class SyncReelsAction extends Zen.BaseAction {
        private _params: ISyncReelsActionParams;

        /**
         * Creates a SyncReelsAction instance.
         * @param params Action parameters of type ISyncReelsActionParams (matrixName: string, syncEntries: ISymbolMatrixReelSyncEntry[])
         */
        public constructor( params: ISyncReelsActionParams ) {
            super();
            this._params = params;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._params = undefined;
            super.destroy();
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const { matrixName, syncEntries } = this._params;

            // Get target symbol matrix
            const matrix = SymbolMatrix.getInstance( matrixName );

            // Perform sync
            matrix.operate<Zen.Slots.ISymbolMatrixSyncOperationParams>( Zen.Slots.SymbolMatrixOperations.SYNC_REELS, { syncEntries } );

            /* DEBUG_START */
            this.debugParams = syncEntries;
            /* DEBUG_END */

            this.complete();
        }
    }

}
