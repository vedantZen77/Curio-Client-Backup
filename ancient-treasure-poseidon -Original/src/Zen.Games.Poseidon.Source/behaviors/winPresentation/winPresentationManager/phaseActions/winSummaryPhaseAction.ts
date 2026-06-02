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
    }
}