module Game {

    /**
     * Set the animation state of vis area symbols during the win presentation.
     */
    export class SetWinCycleSymbolsToAnimationStateAction extends Zen.BaseAction {
        private _animationStates: string[];
        private _matrix: Zen.Slots.ISymbolMatrix;
        private _animationKey: string;
        private _depthOrder: any[];

        /**
         * Creates a new SetWinCycleSymbolsToAnimationStateAction instance.
         * @param animationStates The animation states to set each symbol to.
         * @param matrixName The matrix whose symbol animation states should be set.
         * @param animationKey (Optional) The animation key to use for the win animation.
         */
        public constructor( animationStates: string[], matrix: Zen.Slots.ISymbolMatrix, animationKey?: string ) {
            super();
            this._animationStates = animationStates;
            this._matrix = matrix;
            this._animationKey = animationKey;

            this._depthOrder = Zen.Engine.game.gameConfig.configSettings["symbolDepthOrder"];
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._animationStates = undefined;
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            let symbols: Zen.Slots.IDisplaySymbol[] = [];

            for ( let i = 0; i < this._animationStates.length; ++i ) {

                // Only set states for those indices which are defined
                if ( this._animationStates[i] === undefined ) {
                    continue;
                }

                const cell = this._matrix.getCellAt( i );
                if ( cell ) {
                    const symbol = cell.getSymbol();
                    symbols.push( symbol );

                    symbol.setAnimationState( this._animationStates[i], this._animationKey );
                }
            }

            this.complete();
        }
    }
}