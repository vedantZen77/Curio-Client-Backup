module Game {

    const localDriverType = "winCycleWhileCountupWinPresentationDriver";

    /**
     * A strategy implementation for the win presentation that starts a countup and then concurrently sequences
     * a summary and then a looping win cycle until the presentation is cleared by an interrupt.  External sequencing
     * is blocked by this driver until the countup completes, but the presentation continues indefinitely until an
     * interrupt is signalled.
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
     * - `autoCompleteAfterCountup` **{boolean}**: TRUE till cause the looping win cycle to evaluate the
     * autoCompleteCondition upon each starting of the win cycle and between each win cycle line presentation.
     * If both the autoCompleteCondition passes and the countup has completed then this driver will cleanup and
     * complete immediately.  FALSE will rely solely on an incoming interrupt signal to terminate the looping
     * win cycle.  Default value is FALSE.
     *
     * - `autoCompleteCondition` **{IConditionalDefinition}**: Defines the condition(s) that must be met for the
     * looping win cycle to be automatically terminated once the countup has completed.  If not defined then this
     * condition evaluates as always TRUE.  This condition is only checked if autoCompleteAfterCountup is TRUE and
     * only at certain times during the presentation.
     *
     * - `timers` **{Dictionary\<WinPresentationTimers\>}**: Provides the initial delay and duration times for each
     * presentation phase.  The default values for any phase's timer left unspecified are 0s for initial delay and
     * 1s for duration.  For this driver, the relevant phases are "Summary" and "Wins".
     * > Example format: `"Wins": { "initialDelay": 1, "duration": 2 }`
     */
    export class WinCycleWhileCountupWinPresentationDriver extends Zen.BaseSubscribable implements IWinPresentationDriver {
        private _actionQueue: Zen.ActionQueue;
        private _context: WinPresentationContext;
        private _unblockCallback: () => void;
        private _completeCallback: () => void;
        private _startCountupFromRunningWin: boolean = false;
        private _endCountupOnRunningTotal: boolean = false;
        private _autoCompleteAfterCountup: boolean = false;
        private _autoCompleteCondition: Zen.Conditional;
        private _timers: Zen.Dictionary<WinPresentationTimers> = {};
        private _sequences: Zen.Slots.IWinSequence[];
        private _waitingForCountup: boolean = false;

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

            this._autoCompleteCondition?.destroy();
            this._autoCompleteCondition = undefined;

            this._unblockCallback = undefined;
            this._completeCallback = undefined;

            this._timers = undefined;
            this._context = undefined;
            this._sequences = undefined;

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

            if ( Zen.Utilities.exists( json.autoCompleteAfterCountup ) ) {
                this._autoCompleteAfterCountup = Boolean( json.autoCompleteAfterCountup );
            }

            if ( Zen.Utilities.exists( json.autoCompleteCondition ) ) {
                this._autoCompleteCondition = new Zen.Conditional( json.autoCompleteCondition );
            }

            if ( Zen.Utilities.exists( json.timers ) ) {
                this._timers = json.timers;
            }
        }

        /**
         * Triggers the driver to evaluate the win presentation context, determine its presentation sequencing, and
         * begin to act upon that presentation.
         * @param context Cached helper values relevant to the win presentation for the latest game outcome.
         * @param unblockCallback Callback method called once the countup has completed.
         * @param completeCallback Callback method called once this driver has completed, cleaned itself up, and no longer
         *      has anything meaningful to do.
         */
        public start( context: WinPresentationContext, unblockCallback: () => void, completeCallback: () => void ): void {
            this._context = context;

            this._unblockCallback = unblockCallback;
            this._completeCallback = completeCallback;

            // Cache the sequences to be cycled.
            if ( context.cascadeIndex !== undefined ) {
                this._sequences = ( context.spinResult.cascades?.[context.cascadeIndex]?.winSequences?.sequences ) ?? [];
            } else {
                this._sequences = context.spinResult.winSequences?.sequences ?? [];
            }

            // If no sequences exist then complete the driver immediately
            if ( this._sequences.length === 0 ) {
                this.doPresentationComplete();
                return;
            }

            this._actionQueue = new Zen.ActionQueue( context.driverName );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            this.startCountup();
        }

        /**
         * Called by the owner of this instance when countup has completed.  This driver tracks that completion
         * in order to auto complete, if configured to do so.  It also calls the unblockCallback to signal this
         * driver's presentation will continue but the external sequencing can advance.
         */
        public handleCountupComplete(): void {
            this._waitingForCountup = false;

            this._unblockCallback?.();
        }

        /**
         * Called by the owner of this instance when an interrupt message has occurred.  This driver completes
         * immediately upon interruption.
         */
        public handleInterrupt(): void {
            this.doPresentationComplete();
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
         * Presents the summary for the current outcome.  The "Summary" phase timers are used, if specified
         * through config, otherwise the default timers are used.
         */
        private doSummaryPhase(): void {
            this._actionQueue.clear();

            const summaryTimers = this._timers["Summary"];
            this._actionQueue.add( new WinSummaryPhaseAction( this._sequences, summaryTimers ) );

            // Chain execution into doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doWinCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Presents the win cycle once and then calls this method again.  This phase is looped indefinitely
         * unless interrupted externally or configured to auto complete and the auto complete conditions pass
         * (which includes the signalled completion of the countup).  The "Wins" phase timers are used, if
         * specified through config, otherwise the default timers are used.
         */
        private doWinCyclePhase(): void {

            // Check for auto completion
            if ( this.shouldAutoComplete() && !this._waitingForCountup ) {
                this.doPresentationComplete();
                return;
            }

            this._actionQueue.clear();

            const cycleTimers = this._timers["Wins"];
            this._actionQueue.add( new WinCyclePhaseAction( this._sequences, cycleTimers ) );

            // Chain execution to repeat doWinCyclePhase
            this._actionQueue.add( new Zen.CallbackAction( this.doWinCyclePhase.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Handler triggered during the win cycle phase between each line presentation.  This driver uses
         * this point to evaluate if auto completion is enabled and has been met, and completes this driver
         * if so.
         * @param message Not used by this handler.
         */
        private onSequenceStep( message: Zen.IMessage ): boolean {
            if ( this.shouldAutoComplete() && !this._waitingForCountup ) {
                this.doPresentationComplete();
                return true;
            }
            return false;
        }

        /**
         * Helper method to evaluate if auto completion is enabled and if so if the optional condition is
         * satisfied.
         */
        private shouldAutoComplete(): boolean {
            return this._autoCompleteAfterCountup && ( this._autoCompleteCondition?.evaluate( this._context ) ?? true );
        }

        /**
         * Ensure the presentation is stopped and elements are restored to a known state and then
         * signal completion by calling the callback saved on start().
         */
        private doPresentationComplete(): void {
            this.unsubscribe( WinSequence.Notifications.ON_SEQUENCE_STEPPED );

            this._actionQueue?.clear();

            Zen.Message.postPriority( WinSequence.Operations.DO_INTERRUPT_SEQUENCE );

            this._completeCallback?.();
        }
    }

    // Register this factory
    Zen.Factory.register( WinCycleWhileCountupWinPresentationDriver, localDriverType );
}
