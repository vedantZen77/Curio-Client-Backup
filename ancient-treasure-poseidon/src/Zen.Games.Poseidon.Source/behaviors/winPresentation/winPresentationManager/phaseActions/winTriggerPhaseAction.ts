module Game {

    /**
     * Action to display all trigger win sequences together.
     */
    export class WinTriggerPhaseAction extends Zen.BaseAction implements IWinPresentationPhaseAction {
        private _actionQueue: Zen.ActionQueue;
        private _winSequences: Zen.Slots.IWinSequence[];
        private _timers: WinPresentationTimers;

        /**
         * Identifier for the phase handled by this action.
         */
        public readonly phase: WinPresentation.Phase = WinPresentation.Phase.TRIGGER;

        /**
         * TRUE if this phase can be skipped.
         */
        public readonly canSkip: boolean = false;

        /**
         * Creates a new WinTriggerPhaseAction.
         * @param winSequences The collection of win sequences to cycle through and present.
         * @param timers Sequence presentation delay configurations.
         */
        public constructor( winSequences: Zen.Slots.IWinSequence[], timers: WinPresentationTimers ) {
            super();

            this._actionQueue = new Zen.ActionQueue( "WinTriggerPhase" );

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

            // Post a message that the trigger cycle is starting
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_TRIGGER_CYCLE_STARTED, undefined, true ) );

            if ( this._winSequences.length > 0 ) {

                // Build the context to present this phase
                let context = new WinSequenceContext( this._timers );
                context.winSequences = this._winSequences;
                context.winningSymbolState = Zen.Slots.SymbolAnimationStates.TRIGGER;
                context.nonWinningSymbolState = Zen.Slots.SymbolAnimationStates.STATIC;

                const sequenceCompleteListener = new Zen.MessageListener( WinSequence.Notifications.ON_SEQUENCE_COMPLETED );

                this._actionQueue.add( new Zen.MessageListenerStartAction( sequenceCompleteListener ) );
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_SEQUENCE, context, true ) );
                this._actionQueue.add( new Zen.MessageListenerWaitAction( sequenceCompleteListener ) );
            }

            // Post a message that trigger cycle has completed
            this._actionQueue.add( new Zen.MessagePostAction( WinPresentation.Notifications.ON_TRIGGER_CYCLE_COMPLETED, undefined, true ) );

            // Clear the win presentation phase
            this._actionQueue.add( new Zen.SetDataAction( Zen.Slots.WinPresentationData.WIN_PRESENTATION_PHASE, undefined ) );

            // Have to callback to complete in order to detect when the internal queue ends
            this._actionQueue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Skips this action.
         */
        public skip(): void {
            // Intentionally blank, not skippable
        }
    }
}