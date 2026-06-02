module Game {

    /**
     * Sets the animation state of all symbols in the vis area to the provided animation state.
     */
    export class SetVisAreaSymbolsToAnimationStateAction extends Zen.BaseAction {

        private _matrixName: string;
        private _animationState: string;

        /**
         * Creates a new SetVisAreaSymbolsToAnimationStateAction instance.
         * @param matrixName The name of the symbol matrix to apply this action to.
         * @param animationState The animation state to set each symbol to.
         */
        public constructor( matrixName: string, animationState: string ) {
            super();
            this._matrixName = matrixName;
            this._animationState = animationState;

            /* DEBUG_START */
            // this.debugParams = "animationState=" + this._animationState;
            /* DEBUG_END */
        }

        /**
         * Executes this action. This action completes immediately.
         */
        public execute(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( this._matrixName );

            if ( Zen.DataManager.getValue<boolean>( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX ) === true ) {
                let symbolMap = Zen.DataManager.getValue<Zen.NumericDictionary<SymbolPresentationInfo>>( WinPresentation.Data.SYMBOL_MAP );

                const numSymbolsInVisArea = matrix.size.x * matrix.size.y;
                for ( let i = 0; i < numSymbolsInVisArea; ++i ) {
                    symbolMap[i].symbol.setAnimationState( this._animationState );
                }
            } else {
                const numSymbolsInVisArea = matrix.size.x * matrix.size.y;
                for ( let i = 0; i < numSymbolsInVisArea; ++i ) {
                    matrix.getCellAt( i )?.getSymbol()?.setAnimationState( this._animationState );
                }
            }

            this.complete();
        }
    }
}