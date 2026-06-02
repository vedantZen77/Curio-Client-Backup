module Game {

    /**
     * Action to cycle through the non-trigger win sequences.
     */
    export class WinCyclePhaseAction extends Zen.BaseAction implements IWinPresentationPhaseAction {
        private _actionQueue: Zen.ActionQueue;
        private _winSequences: Zen.Slots.IWinSequence[];
        private _timers: WinPresentationTimers;

        /**
         * Identifier for the phase handled by this action.
         */
        public readonly phase: WinPresentation.Phase = WinPresentation.Phase.WIN_SEQUENCES;

        /**
         * TRUE if this phase can be skipped.
         */
        public readonly canSkip: boolean;

        /**
         * Creates a new WinCyclePhaseAction.
         * @param winSequences The collection of win sequences to cycle through and present.
         * @param timers Sequence presentation delay configurations.
         * @param canSkip (Optional) If the phase is allowed to be skipped.  Default is true.
         */
        public constructor( winSequences: Zen.Slots.IWinSequence[], timers: WinPresentationTimers, canSkip: boolean = true ) {
            super();

            this._actionQueue = new Zen.ActionQueue( "WinCyclePhase" );

            /* DEBUG_START */
            // this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._winSequences = winSequences;
            this._timers = timers;
            this.canSkip = canSkip;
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

            // Post a message that the line cycle is starting
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_WIN_CYCLE_STARTED, undefined, true ) );

            for ( let sequence of this._winSequences ) {

                // Build the context to present an individual line of this phase
                let context = new WinSequenceContext( this._timers );
                context.winSequences = [sequence];
                context.winningSymbolState = Zen.Slots.SymbolAnimationStates.WIN;
                context.nonWinningSymbolState = Zen.Slots.SymbolAnimationStates.NONWIN;
                context.showPaylines = true;
                context.showWinAmount = true;

                const sequenceCompleteListener = new Zen.MessageListener( WinSequence.Notifications.ON_SEQUENCE_COMPLETED );
                const bonusMatrixContext = GameUtilities.convertWinContextToBonusMatrixWinContext( context );

                this._actionQueue.add( new Zen.MessageListenerStartAction( sequenceCompleteListener ) );
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_SEQUENCE, context, true ) );
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_SEQUENCE, bonusMatrixContext, true ) );
                this._actionQueue.add( new Zen.MessageListenerWaitAction( sequenceCompleteListener ) );

                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Notifications.ON_SEQUENCE_STEPPED, context, true ) );
            }

            // Set the data property that tracks a complete pass through the win cycle
            this._actionQueue.add( new Zen.SetDataAction( WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE, true ) );

            // Post a message that the line cycle has completed
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_WIN_CYCLE_COMPLETED, undefined, true ) );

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