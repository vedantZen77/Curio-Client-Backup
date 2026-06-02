module Game {

    /**
     * Sets the animation state of all symbols to the provided animation state.
     */
    export class SetSymbolsToAnimationStateAction extends Zen.BaseAction {

        private _matrixName: string;
        private _animationState: string;

        /**
         * Creates a new SetSymbolsToAnimationStateAction instance.
         * @param matrixName The name of the symbol matrix to apply this action to.
         * @param animationState The name of the animation state to be set.
         */
        public constructor( matrixName: string, animationState: string ) {
            super();
            this._matrixName = matrixName;
            this._animationState = animationState;

            /* DEBUG_START */
            this.debugParams = "animationState=" + this._animationState;
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action will complete once all removed symbols are returned to the matrix.
         */
        public execute(): void {

            // If the symbols are currently removed from the matrix when this is called, the action
            // should wait until they are returned to continue in order to avoid animation state set failure.
            if ( Zen.DataManager.getValue<boolean>( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX ) === true ) {
                this.subscribe( SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX, this.onSymbolsReturned.bind( this ) );
            } else {
                this.doComplete();
            }
        }

        /**
         * Completes this action. Sets the animation state of all symbols in the symbol matrix.
         */
        private doComplete(): void {
            let matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );
            let totalSymbols = matrix.size.x * matrix.size.y;
            
            // Check if turbo spin is enabled
            const isTurboSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN ) === true;
            
            for ( let i = 0; i < totalSymbols; ++i ) {
                let cell = matrix.getCellAt( i );
                let symbol = cell.getSymbol();
                
                if ( !symbol ) {
                    continue;
                }
                
                let stateToApply = this._animationState;
                
                // Handle "summary" state - use turboWin when turbo spin is enabled
                if ( stateToApply === "summary" || stateToApply === Zen.Slots.SymbolAnimationStates.SUMMARY ) {
                    const symbolContent = symbol.symbolContent;
                    
                    if ( symbolContent && symbolContent.animationStates && isTurboSpinEnabled ) {
                        // Use turboWin instead of summary when turbo spin is enabled
                        if ( symbolContent.animationStates["turboWin"] ) {
                            stateToApply = "turboWin";
                        }
                    }
                }
                
                symbol.setAnimationState( stateToApply );
            }

            this.complete();
        }

        /**
         * Handler for a symbols returned to matrix message.
         * @param message The message received.
         */
        private onSymbolsReturned( message: Zen.IMessage ): boolean {
            this.unsubscribe( SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX );
            this.doComplete();
            return true;
        }
    }
}