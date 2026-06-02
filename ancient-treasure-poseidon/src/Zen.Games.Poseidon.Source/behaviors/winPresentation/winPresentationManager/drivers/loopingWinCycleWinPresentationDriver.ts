module Game {

    const localDriverType = "loopingWinCycleWinPresentationDriver";

    /**
     * A strategy implementation for the win presentation that presents a win cycle (optionally appending trigger
     * sequences in that cycle) that loops until the win presentation is ended by an interrupt.  This presentation
     * does not block other sequencing and thus calls unblockCallback immediately.
     *
     * The configurable parameters are:
     *
     * - `includeTriggers` **{boolean}**: TRUE will cycle all win sequences and then all trigger sequences from the
     *  provided context's spinResult.  FALSE will cycle only the win sequences.  Default value is TRUE.
     *
     * - `timers` **{Dictionary\<WinPresentationTimers\>}**: Provides the initial delay and duration times for each
     *  presentation phase.  The default values for any phase's timer left unspecified are 0s for initial delay and
     *  1s for duration.  For this driver, only the "Wins" phase is relevant.
     * > Example format: `"Wins": { "initialDelay": 1, "duration": 2 }`
     */
    export class LoopingWinCycleWinPresentationDriver implements IWinPresentationDriver {
        private _actionQueue: Zen.ActionQueue;
        private _completeCallback: () => void;
        private _includeTriggers: boolean = true;
        private _timers: Zen.Dictionary<WinPresentationTimers> = {};
        private _sequences: Zen.Slots.IWinSequence[];

        /**
         * Factory product type.
         */
        public readonly type: string = localDriverType;

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._actionQueue?.destroy();
            this._actionQueue = undefined;

            this._completeCallback = undefined;

            this._timers = undefined;
            this._sequences = undefined;
        }

        /**
         * Applies the params for this factory product.
         *
         * See class header for parameter descriptions.
         */
        public applyParams( json: any ): void {
            if ( Zen.Utilities.exists( json.includeTriggers ) ) {
                this._includeTriggers = Boolean( json.includeTriggers );
            }

            if ( Zen.Utilities.exists( json.timers ) ) {
                this._timers = json.timers;
            }
        }

        /**
         * Triggers the driver to evaluate the win presentation context, determine its presentation sequencing, and
         * begin to act upon that presentation.
         * @param context Cached helper values relevant to the win presentation for the latest game outcome.
         * @param unblockCallback Callback method called immediately after starting the presentation and before returning
         *      from this method that indicates the greater presentation should not be held up.
         * @param completeCallback Callback method called once this driver has completed, cleaned itself up, and no longer
         *      has anything meaningful to do.
         */
        public start( context: WinPresentationContext, unblockCallback: () => void, completeCallback: () => void ): void {
            this._completeCallback = completeCallback;

            // Cache the sequences to be cycled
            this._sequences = context.spinResult.winSequences?.sequences ?? [];
            if ( this._includeTriggers ) {
                this._sequences = this._sequences.concat( context.spinResult.triggerSequences?.sequences ?? [] );
            }

            // Complete immediately if there are no win sequences to cycle
            if ( this._sequences.length === 0 ) {
                this.doPresentationComplete();
                return;
            }

            this._actionQueue = new Zen.ActionQueue( context.driverName );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            this.doInitializeSymbols();

            // Allow outside sequencing to continue as this presentation loops
            unblockCallback?.();
        }

        /**
         * Called by the owner of this instance when countup has completed.  Has no impact on this driver.
         */
        public handleCountupComplete(): void {
            // Intentionally blank
        }

        /**
         * Called by the owner of this instance when an interrupt message has occurred.  Triggers this presentation to
         * clean up and complete immediately.
         */
        public handleInterrupt(): void {
            this.doPresentationComplete();
        }

        /**
         * Perform necessary setup prior to starting the looping win cycle.
         */
        private doInitializeSymbols(): void {

            this._actionQueue.clear();

            // Chain execution into doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doWinCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Presents the win cycle once and then calls this method again.
         */
        private doWinCyclePhase(): void {

            this._actionQueue.clear();

            this._actionQueue.add( new WinCyclePhaseAction( this._sequences, this._timers["Wins"] ) );

            // Chain execution to repeat doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doWinCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Ensure the presentation is stopped and elements are restored to a known state and then
         * signal completion by calling the callback saved on start().
         */
        private doPresentationComplete(): void {
            this._actionQueue?.clear();

            Zen.Message.postPriority( WinSequence.Operations.DO_INTERRUPT_SEQUENCE );

            this._completeCallback?.();
        }
    }

    // Register this factory
    Zen.Factory.register( LoopingWinCycleWinPresentationDriver, localDriverType );
}
