module Game {

    /**
     * Syncs both symbol matrices with their state from the current spin result.
     */
    export class RestoreSymbolMatricesAction extends Zen.BaseAction {

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );

            const mainMatrixSymbols = GameUtilities.getMainReelSymbols( "endState" );
            const bonusMatrixSymbols = GameUtilities.getBonusMatrixSymbols( "endState" );

            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );

            mainMatrix.operate( Zen.Slots.SymbolMatrixOperations.RESTORE_MATRIX, { reelStops: spinResult.reelState.reelStops, symbolList: mainMatrixSymbols } );

            for ( let i = 0; i < bonusMatrixSymbols.length; i++ ) {
                const symbolName = bonusMatrixSymbols[i];
                if ( Zen.Utilities.exists( symbolName ) ) {
                    const symbol = bonusMatrix.getCellAt( i, false ).getSymbol();
                    symbol.swap( symbolName );
                    symbol.setAnimationState( SymbolAnimationStates.BONUS_MATRIX_HEIGHT );
                }
            }

            GameUtilities.sortSymbols();
            this.complete();
        }
    }
}