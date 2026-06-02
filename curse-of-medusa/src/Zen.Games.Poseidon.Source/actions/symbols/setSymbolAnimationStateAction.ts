module Game {

    /**
     * Set the the animation state of the target symbol.
     */
    export class SetSymbolAnimationStateAction extends Zen.BaseAction {
        private _animationState: string;
        private _symbol: Zen.Slots.IDisplaySymbol;

        /**
         * Creates a new SetSymbolAnimationStateAction instance.
         * @param symbol The symbol to target
         * @param animationState The animation state to change to
         */
        public constructor( symbol: Zen.Slots.IDisplaySymbol, animationState: string ) {

            super();
            this._symbol = symbol;
            this._animationState = animationState;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this._symbol = undefined;
            this._animationState = undefined;
            super.destroy();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {

            if ( Zen.DataManager.getValue<boolean>( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX ) === true ) {
                this._symbol.setAnimationState( this._animationState );
            }

            this.complete();
        }
    }
}