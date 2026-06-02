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

            // Get the reel heights data to determine symbol heights
            const reelHeights = Zen.DataManager.getValue<number[]>( Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS );
            const isReelSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING ) === true;

            for ( let i = 0; i < this._animationStates.length; ++i ) {

                // Only set states for those indices which are defined
                if ( this._animationStates[i] === undefined ) {
                    continue;
                }

                const cell = this._matrix.getCellAt( i );
                if ( cell ) {
                    const symbol = cell.getSymbol();
                    if ( !symbol ) {
                        continue;
                    }

                    symbols.push( symbol );

                    let stateToApply = this._animationStates[i];
                    const columnIndex = Math.floor( i / this._matrix.size.y );
                    const symbolContent = symbol.symbolContent;

                    // Handle "summary" state - use turboWin when turbo spin is enabled
                    if ( stateToApply === "summary" || stateToApply === Zen.Slots.SymbolAnimationStates.SUMMARY ) {
                        // Check if turbo spin is enabled
                        const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
                        const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
                        const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

                        // Use turboWin instead of summary when turbo spin is enabled
                        if ( isTurboSpin && symbolContent && symbolContent.animationStates && symbolContent.animationStates["turboWin"] ) {
                            stateToApply = "turboWin";
                        }
                    }

                    symbol.setAnimationState( stateToApply, this._animationKey );
                }
            }

            this.complete();
        }
    }
}