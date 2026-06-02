module Game {

    /**
     * Action to display the initial win presentation summary.
     */
    export class WinSummaryPhaseAction extends Zen.BaseAction implements IWinPresentationPhaseAction {
        private _actionQueue: Zen.ActionQueue;
        private _winSequences: Zen.Slots.IWinSequence[];
        private _timers: WinPresentationTimers;

        /**
         * Identifier for the phase handled by this action.
         */
        public readonly phase: WinPresentation.Phase = WinPresentation.Phase.SUMMARY;

        /**
         * TRUE if this phase can be skipped.
         */
        public readonly canSkip: boolean = true;

        /**
         * Creates a new WinSummaryPhaseAction.
         * @param winSequences The collection of win sequences to present a summary for.
         * @param timers Sequence presentation delay configurations.
         */
        public constructor( winSequences: Zen.Slots.IWinSequence[], timers: WinPresentationTimers ) {
            super();

            this._actionQueue = new Zen.ActionQueue( "WinSummaryPhase" );

            /* DEBUG_START */
            // this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._winSequences = winSequences;
            this._timers = timers;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this._actionQueue?.destroy();
            this._actionQueue = undefined;
            this._winSequences = undefined;
            this._timers = undefined;
            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Update the win presentation phase
            this._actionQueue.add( new Zen.SetDataAction( Zen.Slots.WinPresentationData.WIN_PRESENTATION_PHASE, this.phase ) );

            // Post a message that win summary is starting
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_SUMMARY_STARTED, undefined, true ) );

            if ( this._winSequences.length > 0 ) {

                // Build the context to present this phase
                const context = new WinSequenceContext( this._timers );
                context.winSequences = this._winSequences;
                context.winningSymbolState = Zen.Slots.SymbolAnimationStates.SUMMARY;
                context.nonWinningSymbolState = Zen.Slots.SymbolAnimationStates.NONWIN;
                context.symbolMatrix = GameDataContainer.SYMBOL_MATRIX_NAME;

                if ( WinSequenceContext.requiresHeightAwareState( context.nonWinningSymbolState ) ) {

                    this.applyHeightAwareNonWinningStates( context );
                }

                const sequenceCompleteListener = new Zen.MessageListener( WinSequence.Notifications.ON_SEQUENCE_COMPLETED );
                const bonusMatrixContext = GameUtilities.convertWinContextToBonusMatrixWinContext( context );

                this._actionQueue.add( new Zen.MessageListenerStartAction( sequenceCompleteListener ) );
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_SEQUENCE, context, true ) );
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_SEQUENCE, bonusMatrixContext, true ) );
                this._actionQueue.add( new Zen.MessageListenerWaitAction( sequenceCompleteListener ) );
            }

            // Post a message that win summary has completed
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_SUMMARY_COMPLETED, undefined, true ) );

            // Clear the win presentation phase
            this._actionQueue.add( new Zen.SetDataAction( Zen.Slots.WinPresentationData.WIN_PRESENTATION_PHASE, undefined ) );

            // Have to callback to complete in order to detect when the internal queue ends
            this._actionQueue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Skips this action. Does not call onActionComplete on the queue which owns this action.
         */
        public skip(): void {
            this._actionQueue?.skip();
            super.skip();
        }

        private applyHeightAwareNonWinningStates( context: WinSequenceContext ): void {
            const matrixName = context.symbolMatrix ?? GameDataContainer.SYMBOL_MATRIX_NAME;
            const matrix = Zen.Slots.SymbolMatrix.getInstance( matrixName );
            if ( !matrix ) {
                return;
            }

            const reelHeights = Zen.DataManager.getValue<number[]>( Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS );
            if ( !reelHeights ) {
                return;
            }

            const winningPositions: { [index: number]: boolean } = {};
            for ( const sequence of context.winSequences ?? [] ) {
                for ( const position of sequence.positions ?? [] ) {
                    winningPositions[position] = true;
                }
            }

            const totalSymbols = matrix.size.x * matrix.size.y;
            for ( let index = 0; index < totalSymbols; ++index ) {
                if ( winningPositions[index] ) {
                    continue;
                }

                const cell = matrix.getCellAt( index );
                const symbol = cell?.getSymbol();
                if ( !symbol ) {
                    continue;
                }

                const columnIndex = Math.floor( index / matrix.size.y );
                const overrideState = this.getHeightOverrideState( symbol, columnIndex, reelHeights );
                if ( overrideState ) {
                    symbol.setAnimationState( overrideState );
                }
            }
        }

        private getHeightOverrideState(
            symbol: Zen.Slots.IDisplaySymbol,
            columnIndex: number,
            reelHeights: number[]
        ): string {
            const currentState = symbol.getAnimationState ? symbol.getAnimationState() : "";
            if ( currentState && /^Height([2-8])$/.test( currentState ) ) {
                return currentState;
            }

            const symbolContent = symbol.symbolContent;
            if ( !symbolContent || !symbolContent.animationStates ) {
                return undefined;
            }

            let hasHeightStates = false;
            for ( let height = 2; height <= 8; height++ ) {
                if ( symbolContent.animationStates["Height" + height] ) {
                    hasHeightStates = true;
                    break;
                }
            }

            if ( !hasHeightStates ) {
                return undefined;
            }

            const symbolHeight = reelHeights[columnIndex] !== undefined ? reelHeights[columnIndex] : 4;
            const clampedHeight = Math.max( 2, Math.min( 8, symbolHeight ) );
            const heightStateName = "Height" + clampedHeight;

            return symbolContent.animationStates[heightStateName] ? heightStateName : undefined;
        }
    }
}