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
            // If duration is 0 and all transform values are 0, skip tween execution and complete immediately
            if ( this._config.duration === 0 ) {
                const toValues = this._config.to || {};
                const hasNonZeroTransform = Object.keys( toValues ).some( ( key ) => {
                    const rawValue = toValues[key];
                    const value = typeof rawValue === "string" ? parseFloat( rawValue ) : rawValue;
                    return !isNaN( value as number ) && value !== 0;
                } );

                // If no transform values or all are 0, skip tween and complete immediately
                if ( !hasNonZeroTransform ) {
                    this.onTweensComplete();
                    return;
                }
            }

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
            // CRITICAL: Add null checks before calling emit to prevent
            // "Cannot read properties of undefined (reading 'emit')" error
            // These properties may be undefined if animator is destroyed during tween execution
            if (this.onAnimationComplete) {
                this.onAnimationComplete.emit( this );
            }
            if (this.onComplete) {
                this.onComplete.emit( this );
            }

            this.unregisterAllSubscriptions();
        }
    }
}