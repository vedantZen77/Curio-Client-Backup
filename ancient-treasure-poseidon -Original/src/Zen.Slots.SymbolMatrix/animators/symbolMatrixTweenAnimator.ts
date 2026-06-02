module Zen.Slots {

    /**
     * Performing a configured tween on symbols in the attached group.
     */
    export class SymbolMatrixTweenAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixTweenAnimatorConfig> {

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            let cummulativeDelay = ( this._config.options.delay ?? 0 );
            const cells = ( this._config.reverse ? this._attachedCells.slice().reverse() : this._attachedCells.slice() );

            // Perform the tween on each symbol.
            for ( const cell of cells ) {

                // Tie completion of this animator to the completion of the tween on the last iterated symbol.
                const onComplete = cell.index === cells.slice( -1 )[0].index ? this.onTweensComplete.bind( this ) : undefined;

                Zen.Tween.to(
                    cell.getSymbol(),
                    this._config.duration,
                    this._config.to,
                    { ease: Zen.Interpolate.InterpolateMap[this._config.ease], delay: cummulativeDelay, ...this._config.options }
                ).onComplete( onComplete );

                cummulativeDelay += this._config.delayBetweenSymbols;
            }
        }

        /**
         * Callback for the completion of the final symbol's tween.
         */
        protected onTweensComplete(): void {
            this.onAnimationComplete.emit( this );
            this.onComplete.emit( this );

            this.unregisterAllSubscriptions();
        }
    }
}