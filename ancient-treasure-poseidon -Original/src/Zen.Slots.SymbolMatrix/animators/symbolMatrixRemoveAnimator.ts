/// <reference path="baseSymbolMatrixAnimator.ts" />

module Zen.Slots {

    /** Data for each of the attached cells */
    interface ICellData {

        /** The attached cell */
        cell: ISymbolMatrixCell;

        /** The corresponding symbol */
        symbol: IDisplaySymbol;

        /** The name of the corresponding delay timer */
        delayTimerName: string;
    }

    /**
     * A SymbolMatrix animator that performs "remove" animation mechanics.
     */
    export class SymbolMatrixRemoveAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixRemoveAnimatorConfig>
        implements ISymbolMatrixAnimator, IFactoryProduct {

        // Animation counters.
        private _numSymbolsToRemove = 0;
        private _numSymbolsRemoved = 0;
        private _cellData: ICellData[] = [];
        private _duration = 0;

        /**
         * Animator type.
         */
        public type: string = "symbolMatrixRemoveAnimator";

        /**
         * Creates a SymbolMatrixRemoveAnimator instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            super.destroy();
            this._cellData = undefined;
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            const cascadingTimings = timings as SymbolMatrixCascadingAnimatorTimings;
            this._duration = cascadingTimings.duration;

            this.subscribe( SymbolMatrixInputs.REQUEST_QUICK_STOP, this.onQuickStop.bind( this ) );

            for ( const cell of this._attachedCells ) {
                this._numSymbolsToRemove++;

                // Delay by the amount of time passed in.
                const delayTimerName = Zen.TimerManager.startUniqueTimer(
                    `${this.type}:InitialDelay`,
                    cascadingTimings.delay,
                    this.onSymbolRemoveStart.bind( this ),
                    [cell]
                );
                this._cellData.push( { cell, symbol: cell.getSymbol(), delayTimerName } );
            }
        }

        /**
         * If the animator has not started the actual remove yet, this updates the timer delay to the passed in value
         * @param delay The new delay to use, if the animator has not started yet
         */
        public overrideDelay( cell: ISymbolMatrixCell, delay: number ) {
            let cellData = this.getCellData( cell );
            if ( cellData.delayTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( cellData.delayTimerName );
                Zen.TimerManager.startTimer( cellData.delayTimerName, delay, this.onSymbolRemoveStart.bind( this ), [cell] );
            }
        }

        /**
         * Returns whether the animator is still delaying before starting the remove animation
         * @returns Whether the animator is still delaying before starting the remove animation
         */
        public isDelaying( cell: ISymbolMatrixCell ): boolean {
            return this.getCellData( cell ).delayTimerName !== undefined;
        }

        /**
         * Returns the animation key to use for the remove animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForRemoveAnimation(): string {
            return this._config.defaultRemoveAnimationKey.getValue();
        }

        /**
         * Called when the remove starts.
         * @param cell The affected cell.
         */
        private onSymbolRemoveStart( cell: ISymbolMatrixCell ): void {
            const config = this._config as SymbolMatrixRemoveAnimatorConfig;
            let cellData = this.getCellData( cell );
            cellData.delayTimerName = undefined;
            let symbol = cellData.symbol;

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorStart );
            }

            let animationKey = this.getAnimationKeyForRemoveAnimation();

            // Remove symbol from cell
            cell.setSymbol( undefined );

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.REMOVE, animationKey );

            // Notify anything interested that this symbol phase has started.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_REMOVE_STARTED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_REMOVE_STARTED, parcel );

            // Start the timer that completes the animator, ending the phase for this symbol.
            Zen.TimerManager.startUniqueTimer(
                `${this.type}:CompleteDelay`,
                this._duration,
                this.onSymbolRemoveComplete.bind( this ),
                [cell]
            );

            let poolDelay =
                Utilities.exists( animationKey ) ?
                    ( config.poolDelay as Dictionary<number> )[animationKey] :
                    ( config.poolDelay as number );

            // Start the timer that pools the symbol.  This may occur after the animator
            // itself completes, which allows the remove animations to continue after the remove phase ends.
            Zen.TimerManager.startUniqueTimer(
                `${this.type}:PoolDelay`,
                poolDelay,
                SymbolMatrixRemoveAnimator.onPoolDelayComplete,
                [symbol, this._matrix]
            );

            // Emit start signal
            this.onStart.emit( this );
        }

        /**
         * Called when the animator should complete.
         * @param cell The affected cell.
         */
        private onSymbolRemoveComplete( cell: ISymbolMatrixCell ): void {
            const config = this._config as SymbolMatrixRemoveAnimatorConfig;
            this._numSymbolsRemoved++;

            let cellData = this.getCellData( cell );
            let symbol = cellData.symbol;

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorComplete ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorComplete );
            }

            // Notify anything interested that this symbol phase has ended.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_REMOVE_ENDED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_REMOVE_ENDED, parcel );

            // All symbols removed
            if ( this._numSymbolsRemoved === this._numSymbolsToRemove ) {

                // Dispatch complete
                this.onAnimationComplete.emit( this );
                this.onComplete.emit( this );
            }
        }

        /**
         * Called when a symbol should be pooled
         * @param symbol The symbol.
         * @param matrix The symbol matrix that should pool the symbol.
         */
        private static onPoolDelayComplete( symbol: IDisplaySymbol, matrix: ISymbolMatrix ): void {

            // Pool symbol
            matrix.poolSymbol( symbol );

            // Set the animation state to static.
            symbol.setAnimationState( SymbolAnimationStates.STATIC );
        }

        private getCellData( cell: ISymbolMatrixCell ) {
            return Zen.ArrayUtilities.find( this._cellData, ( data ) => data.cell === cell );
        }

        /**
         * Message: User requested quick stop.
         * @param msg
         */
        private onQuickStop( msg: Zen.IMessage ): boolean {
            this._cellData.forEach( ( cell ) => {
                Zen.TimerManager.skipTimer( cell.delayTimerName );
            } );
            return true;
        }
    }
}