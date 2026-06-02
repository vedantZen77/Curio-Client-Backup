module Zen.Slots {

    /**
     * An action which updates a SymbolMatrix's symbols to be in sync with the reel stops on the slot data's
     * initial state.
     */
    export class RestoreSymbolMatrixFromReelStopsAction extends Zen.BaseAction {
        private _matrixName: string;

        /**
         * Creates a UpdateSymbolMatrixFromReelStopsAction instance.
         * @param matrixName The name of the symbol matrix to be restored.
         */
        public constructor( matrixName: string ) {
            super();
            this._matrixName = matrixName;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {

            // Get symbol matrix.
            const matrix = SymbolMatrix.getInstance( this._matrixName );

            // Perform the restore operation.
            matrix.operate( SymbolMatrixOperations.RESTORE_MATRIX, undefined );

            this.complete();
        }
    }

}
