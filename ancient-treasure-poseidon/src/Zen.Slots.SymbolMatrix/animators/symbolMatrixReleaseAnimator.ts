/// <reference path="baseSymbolMatrixAnimator.ts" />

module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "release" animation mechanics.
     */
    export class SymbolMatrixReleaseAnimator extends BaseSymbolMatrixAnimator implements ISymbolMatrixAnimator, IFactoryProduct {

        // Animation counters.
        private _numSymbolsToRelease = 0;
        private _numSymbolsReleased = 0;

        /**
         * Animator type.
         */
        public type: string = "symbolMatrixReleaseAnimator";

        /**
         * Creates a SymbolMatrixReleaseAnimator instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            super.destroy();
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            const config = this._config as SymbolMatrixReleaseAnimatorConfig;
            const cascadingTimings = timings as SymbolMatrixCascadingAnimatorTimings;

            // Animate symbol out to final target release position
            for ( const cell of this._attachedCells ) {
                this._numSymbolsToRelease++;
                let symbol = cell.getSymbol();
                let x = symbol.transform.position.x + config.offset.x;
                let y = symbol.transform.position.y + config.offset.y;
                let z = symbol.transform.position.y + config.offset.z;
                let ease = Zen.Interpolate.InterpolateMap[config.ease];
                Zen.Tween.to( symbol.transform.position, cascadingTimings.duration, { x, y, z }, { delay: cascadingTimings.delay, ease } )
                    .onStart( this.onSymbolReleaseStart.bind( this ), [cell] )
                    .onComplete( this.onSymbolReleaseComplete.bind( this ), [cell] );
            }
        }

        /**
         * Returns the animation key to use for the release animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForReleaseAnimation(): string {
            return undefined;
        }

        /**
         * Called when the release starts.
         * @param cell The affected cell.
         */
        private onSymbolReleaseStart( cell: ISymbolMatrixCell ): void {
            const config = this._config as SymbolMatrixReleaseAnimatorConfig;
            let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorStart );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.RELEASE, this.getAnimationKeyForReleaseAnimation() );

            // Notify anything interested that this symbol phase has started.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_RELEASE_STARTED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_RELEASE_STARTED, parcel );

            // Emit start signal 
            this.onStart.emit( this );
        }

        /**
         * Called when the release ends.
         * @param cell The affected cell.
         */
        private onSymbolReleaseComplete( cell: ISymbolMatrixCell ): void {
            const config = this._config as SymbolMatrixReleaseAnimatorConfig;
            this._numSymbolsReleased++;

            let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorComplete ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorComplete );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.STATIC );

            // Notify anything interested that this symbol phase has ended.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_RELEASE_ENDED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_RELEASE_ENDED, parcel );

            // Pool symbol
            this._matrix.poolSymbol( symbol );

            // All symbols released
            if ( this._numSymbolsReleased === this._numSymbolsToRelease ) {

                // Remove symbols from cells
                for ( const attachedCell of this._attachedCells ) {
                    attachedCell.setSymbol( undefined );
                }

                // Dispatch complete
                this.onAnimationComplete.emit( this );
                this.onComplete.emit( this );
            }
        }
    }
}
