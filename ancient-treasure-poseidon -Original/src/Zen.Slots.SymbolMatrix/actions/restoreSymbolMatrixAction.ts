module Zen.Slots {

    /**
     * Restores the symbol matrix, using both the reel stops and the symbol list as input from the slot data's
     * initial state.
     */
    export class RestoreSymbolMatrixAction extends Zen.BaseAction {
        private _matrixName: string;
        private _symbolListOverride: string[];

        /**
         * Creates a RestoreSymbolMatrixAction instance.
         * @param matrixName The name of the symbol matrix to be restored.
         * @param symbolListOverride (Optional) The symbol list to restore from instead of that in the initial reel state.
         */
        public constructor( matrixName: string, symbolListOverride?: string[] ) {
            super();
            this._matrixName = matrixName;
            this._symbolListOverride = symbolListOverride;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {

            // Get dependencies
            const matrix = SymbolMatrix.getInstance( this._matrixName );
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;
            const reelState = Zen.DataManager.getValue<IReelState>( SlotData.INITIAL_STATE, gameState );

            // Get reel stops
            const reelStops = reelState.reelStops;
            const symbolList = reelState.symbolList;

            // Perform the restore operation.
            matrix.operate( SymbolMatrixOperations.RESTORE_MATRIX, { reelStops, symbolList: ( this._symbolListOverride ?? symbolList ) } );

            this.complete();
        }
    }

}
