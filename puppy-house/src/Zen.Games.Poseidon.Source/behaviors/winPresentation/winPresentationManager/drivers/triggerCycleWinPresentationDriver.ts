module Game {

    const localDriverType = "triggerCycleWinPresentationDriver";

    /**
     * A strategy implementation for the win presentation that starts a countup and then concurrently sequences
     * a summary, win cycle, then trigger cycle.  The win cycle will only start if the countup is still running
     * once the summary completes, and will only cycle until the countup completes.  If interruption is enabled
     * then the sequence will jump to the trigger cycle upon interruption.  Both the unblockCallback and
     * completeCallback are only called once the trigger cycle presentation has completed.
     *
     * The configurable parameters are:
     *
     * - `startCountupFromRunningWin` **{boolean}**: TRUE will start the countup from the end value minus the
     * winAmount from the latest spinResult.  FALSE will start the countup from 0.  Default value is FALSE.
     * If this parameter is defined and endCountupOnRunningTotal is not then both flags take on the same value;
     * this is a shorthand for two common countup scenarios with the option of greater configurability.
     *
     * - `endCountupOnRunningTotal` **{boolean}**: TRUE will complete the countup on the totalWinAmount from
     * the latest spinResult.  FALSE will complete the countup on the winAmount.  Default value is FALSE
     * unless startCountupFromRunningWin is defined and this parameter is not.
     *
     * - `allowInterruption` **{boolean}**: TRUE will cut off the summary or win cycle and begin the trigger cycle
     * if an interrupt is signalled.  FALSE will ignore interrupts and only start the trigger cycle once the
     * countup is complete.  Default value is TRUE.
     *
     * - `timers` **{Dictionary\<WinPresentationTimers\>}**: Provides the initial delay and duration times for each
     * presentation phase.  The default values for any phase's timer left unspecified are 0s for initial delay and
     * 1s for duration.  For this driver, the relevant phases are "Summary", "Wins", and "Trigger".
     * > Example format: `"Wins": { "initialDelay": 1, "duration": 2 }`
     */
    export class TriggerCycleWinPresentationDriver extends Zen.BaseSubscribable implements IWinPresentationDriver {
        private _actionQueue: Zen.ActionQueue;
        private _unblockCallback: () => void;
        private _completeCallback: () => void;
        private _startCountupFromRunningWin: boolean = false;
        private _endCountupOnRunningTotal: boolean = false;
        private _allowInterruption: boolean = true;
        private _timers: Zen.Dictionary<WinPresentationTimers> = {};
        private _context: WinPresentationContext;
        private _winSequences: Zen.Slots.IWinSequence[];
        private _triggerSequences: Zen.Slots.IWinSequence[];
        private _waitingForCountup: boolean = false;
        private _hasDoneTriggerPhase: boolean = false;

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

            this._unblockCallback = undefined;
            this._completeCallback = undefined;

            this._timers = undefined;
            this._context = undefined;
            this._winSequences = undefined;
            this._triggerSequences = undefined;

            super.destroy();
        }

        /**
         * Applies the params for this factory product.
         *
         * See class header for parameter descriptions.
         */
        public applyParams( json: any ): void {
            if ( Zen.Utilities.exists( json.startCountupFromRunningWin ) ) {
                this._startCountupFromRunningWin = Boolean( json.startCountupFromRunningWin );
                this._endCountupOnRunningTotal = this._startCountupFromRunningWin;
            }

            if ( Zen.Utilities.exists( json.endCountupOnRunningTotal ) ) {
                this._endCountupOnRunningTotal = Boolean( json.endCountupOnRunningTotal );
            }

            if ( Zen.Utilities.exists( json.allowInterruption ) ) {
                this._allowInterruption = Boolean( json.allowInterruption );
            }

            if ( Zen.Utilities.exists( json.timers ) ) {
                this._timers = json.timers;
            }
        }

        /**
         * Triggers the driver to evaluate the win presentation context, determine its presentation sequencing, and
         * begin to act upon that presentation.
         * @param context Cached helper values relevant to the win presentation for the latest game outcome.
         * @param unblockCallback Callback method called after the trigger presentation has completed.  This driver
         *      holds up the greater presentation until it is fully done presenting.
         * @param completeCallback Callback method called once this driver has completed, cleaned itself up, and no longer
         *      has anything meaningful to do.
         */
        public start( context: WinPresentationContext, unblockCallback: () => void, completeCallback: () => void ): void {
            this._context = context;

            this._unblockCallback = unblockCallback;
            this._completeCallback = completeCallback;

            // Cache the sequences to be cycled.  If none exist then an empty array will cause the
            // phase to execute but complete immediately
            this._winSequences = context.spinResult.winSequences?.sequences ?? [];
            this._triggerSequences = context.spinResult.triggerSequences?.sequences ?? [];

            this._actionQueue = new Zen.ActionQueue( context.driverName );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            this.startCountup();
        }

        /**
         * Called by the owner of this instance when countup has completed.  This driver tracks that completion
         * and applies it synchronously as its presentation progresses.
         */
        public handleCountupComplete(): void {
            this._waitingForCountup = false;
        }

        /**
         * Called by the owner of this instance when an interrupt message has occurred.  Acts the same as
         * handleCountupComplete in the event that hasn't already happened.  Additionally, if interruption is
         * enabled and the trigger cycle is not currently active then the current phase is interrupted and the
         * trigger cycle is started immediately.
         */
        public handleInterrupt(): void {
            this._waitingForCountup = false;

            if ( this._allowInterruption && !this._hasDoneTriggerPhase ) {
                this.doTriggerCyclePhase();
            }
        }

        /**
         * Perform necessary setup prior to starting the presentation and kicks off the countup associated with the
         * latest outcome being presented.
         */
        private startCountup(): void {
            this._actionQueue.clear();

            // Determine the countup start and end values based on the driver configuration
            const spinResult = this._context.spinResult;
            const targetAmount = this._endCountupOnRunningTotal ? spinResult.totalWinAmount : spinResult.winAmount;
            const startAmount = this._startCountupFromRunningWin ? ( targetAmount - spinResult.winAmount ) : 0;

            this._waitingForCountup = true;
            this.subscribe( WinSequence.Notifications.ON_SEQUENCE_STEPPED, this.onSequenceStep.bind( this ) );

            this._actionQueue.add( new StartWinCountupAction( targetAmount, startAmount ) );

            // Chain execution into doSummaryPhase
            this._actionQueue.add( new Zen.CallbackAction( this.doSummaryPhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Presents the summary for the current outcome, combining all win sequences and trigger sequences.  The
         * "Summary" phase timers are used, if specified through config, otherwise the default timers are used.
         */
        private doSummaryPhase(): void {
            this._actionQueue.clear();

            const summaryTimers = this._timers["Summary"];
            const summarySequences = this._winSequences.concat( this._triggerSequences );
            this._actionQueue.add( new WinSummaryPhaseAction( summarySequences, summaryTimers ) );

            // Chain execution into doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doWinCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Presents the win cycle once and then calls this method again.  This phase is advanced beyond
         * once the countup has completed; either upon starting each new win cycle or upon completing
         * an individual line presentation.  The "Wins" phase timers are used, if specified through config,
         * otherwise the default timers are used.
         */
        private doWinCyclePhase(): void {

            // If the countup has completed then skip the win cycle and jump straight to the trigger cycle
            if ( !this._waitingForCountup ) {
                this.doTriggerCyclePhase();
                return;
            }

            this._actionQueue.clear();

            const cycleTimers = this._timers["Wins"];
            this._actionQueue.add( new WinCyclePhaseAction( this._winSequences, cycleTimers ) );

            // Chain execution to repeat doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doTriggerCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Handler triggered during the win cycle phase between each line presentation.  This driver uses
         * this point to evaluate if the countup has completed and advances beyond the win cycle to the
         * trigger cycle if so.
         * @param message Not used by this handler.
         */
        private onSequenceStep( message: Zen.IMessage ): boolean {
            if ( !this._waitingForCountup ) {
                this.doTriggerCyclePhase();
                return true;
            }
            return false;
        }

        /**
         * Presents each trigger sequence once and then advances the presentation to completion.  The
         * "Trigger" phase timers are used, if specified through config, otherwise the default timers are used.
         */
        private doTriggerCyclePhase(): void {
            this.unsubscribe( WinSequence.Notifications.ON_SEQUENCE_STEPPED );
            this._hasDoneTriggerPhase = true;

            this._actionQueue.clear();

            // If there are no trigger sequences to present then the phase will execute and complete immediately
            const cycleTimers = this._timers["Trigger"];
            this._actionQueue.add( new WinCyclePhaseAction( this._triggerSequences, cycleTimers ) );

            // Chain execution directly to the completion of this driver
            this._actionQueue.add( new Zen.CallbackAction( this.doPresentationComplete.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Ensure the presentation is stopped then signal both the unblocking of external sequencing and
         * the completion of this driver by calling the callbacks saved on start().
         */
        private doPresentationComplete(): void {
            this._actionQueue.clear();

            this._unblockCallback?.();
            this._completeCallback?.();
        }
    }

    // Register this factory
    Zen.Factory.register( TriggerCycleWinPresentationDriver, localDriverType );
}
