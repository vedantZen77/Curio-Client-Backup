module Game {

    const localDriverType = "winCountupWinPresentationDriver";

    /**
     * A strategy implementation for the win presentation that starts a countup and then completes once the countup completes.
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
     * - `awaitCountupCondition` **{IConditionalDefinition}**: Defines the condition(s) that must be met for the
     * driver to wait for the countup to complete before calling its unblock handler to allow for external execution
     * to continue.
     *
     * - `timers` **{Dictionary\<WinPresentationTimers\>}**: Provides the initial delay and duration times for each
     * presentation phase.  The default values for any phase's timer left unspecified are 0s for initial delay and
     * 1s for duration.  For this driver, the relevant phases are "Summary" and "Wins".
     * > Example format: `"Wins": { "initialDelay": 1, "duration": 2 }`
     */
    export class WinCountupWinPresentationDriver extends Zen.BaseSubscribable implements IWinPresentationDriver {
        private _actionQueue: Zen.ActionQueue;
        private _context: WinPresentationContext;
        private _unblockCallback: () => void;
        private _completeCallback: () => void;
        private _startCountupFromRunningWin: boolean = false;
        private _endCountupOnRunningTotal: boolean = false;
        private _doCountupCondition: Zen.Conditional;
        private _awaitCountupCondition: Zen.Conditional;
        private _timers: Zen.Dictionary<WinPresentationTimers> = {};
        private _isAwaitingCountup: boolean;
        private _hasUpdatedTotalWin: boolean = false;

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

            this._doCountupCondition?.destroy();
            this._doCountupCondition = undefined;

            this._awaitCountupCondition?.destroy();
            this._awaitCountupCondition = undefined;

            this._unblockCallback = undefined;
            this._completeCallback = undefined;

            this._timers = undefined;
            this._context = undefined;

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

            if ( Zen.Utilities.exists( json.doCountupCondition ) ) {
                this._doCountupCondition = new Zen.Conditional( json.doCountupCondition );
            }

            if ( Zen.Utilities.exists( json.awaitCountupCondition ) ) {
                this._awaitCountupCondition = new Zen.Conditional( json.awaitCountupCondition );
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

            this._isAwaitingCountup = ( this._awaitCountupCondition?.evaluate( this._context ) ?? false );

            this._unblockCallback = unblockCallback;
            this._completeCallback = completeCallback;

            this._actionQueue = new Zen.ActionQueue( context.driverName );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            const isTurboSpin: boolean = Zen.DataManager.getValue<boolean>(
                Zen.Slots.GameData.DO_TURBO_SPIN
            ) === true
                || Zen.DataManager.getValue<boolean>( Game.General.Data.FORCED_TURBO_ACTIVE ) === true;

            if ( isTurboSpin ) {
                this._isAwaitingCountup = false;
                this.startTurboInstantWin();
                this._unblockCallback?.();
                return;
            }

            this.startCountup();

            if ( !this._isAwaitingCountup ) {
                this._unblockCallback?.();
            }
        }

        /**
         * Called by the owner of this instance when countup has completed.  This driver tracks that completion
         * in order to auto complete, if configured to do so.  It also calls the unblockCallback to signal this
         * driver's presentation will continue but the external sequencing can advance.
         */
        public handleCountupComplete(): void {

            Zen.Message.postPriority( Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE );

            const runningTotalWin = Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN );
            const formattedTotalWin = Zen.CurrencyManager.formatWinDisplay( runningTotalWin, false );
            const winAmountParcel = { text: formattedTotalWin, value: runningTotalWin };
            Zen.Message.postPriority( Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT, winAmountParcel );

            this._hasUpdatedTotalWin = true;
        }

        /**
         * Called by the owner of this instance when an interrupt message has occurred.  This driver completes
         * immediately upon interruption.
         */
        public handleInterrupt(): void {
            // Intentionally blank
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

            const betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            const winMultiple = ( targetAmount - startAmount ) / betSize;

            if ( this._doCountupCondition?.evaluate( { targetAmount, startAmount, winMultiple } ) ?? true ) {

                this._actionQueue.add( new StartWinCountupAction( targetAmount, startAmount ) );

                if ( this._isAwaitingCountup ) {
                    this._actionQueue.add( new Zen.MessageListenAction( Game.Countup.Notifications.ON_LINGER_COMPLETED ) );
                    this._actionQueue.add( new Zen.CallbackAction( this.doPresentationComplete.bind( this ) ) );
                }

                this._actionQueue.execute();
            } else if ( this._isAwaitingCountup ) {
                this.doPresentationComplete();
            } else {
                Zen.Message.postPriority( Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE );
            }
        }

        private startTurboInstantWin(): void {
            this._actionQueue.clear();

            const spinResult = this._context.spinResult;
            const targetAmount = this._endCountupOnRunningTotal ? spinResult.totalWinAmount : spinResult.winAmount;
            const activeBet = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            const winMultiple: number = ( activeBet > 0 ) ? ( targetAmount / activeBet ) : 0;

            // Post big win notifications IMMEDIATELY to reduce delay between symbol explosion and big win container.
            // This ensures the big win container appears as soon as possible during turbo spin.
            // The SKIP_BIGWIN_DURING_FORCED_TURBO flag is still used by other behaviors
            // (like fadeInDuringBigWin) to control banner visibility, but we post the
            // notifications so pauseContinuousSpinOnBigWin can pause spinning during forced turbo.
            if ( winMultiple >= 15 ) {
                // Post the big win counting start message immediately to trigger big win container appearance
                Zen.Message.postPriority( "Config.BigWin.Notifications.ON_GENERIC_BIG_WIN_COUNTING_START" );
                
                if ( winMultiple >= 90 ) {
                    Zen.Message.postPriority( "Config.Countup.Notifications.ON_HIT_90x" );
                } else if ( winMultiple >= 60 ) {
                    Zen.Message.postPriority( "Config.Countup.Notifications.ON_HIT_60x" );
                } else if ( winMultiple >= 30 ) {
                    Zen.Message.postPriority( "Config.Countup.Notifications.ON_HIT_30x" );
                } else {
                    Zen.Message.postPriority( "Config.Countup.Notifications.ON_HIT_15x" );
                }
            }

            // 1) Snap the main win value immediately by starting and completing the countup
            //    with startingValue equal to the final totalWin. This guarantees that any
            //    big-win banner which appears will always have the correct win value already
            //    visible in the win summary text container.
            Zen.Message.postPriority(
                Zen.Slots.WinPresentationMessage.COUNT_UP_START,
                {
                    activeBet,
                    totalWin: targetAmount,
                    startingValue: targetAmount,
                    skipHoldTime: true,
                    skipLingerTime: true
                }
            );

            Zen.Message.postPriority(
                Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE,
                { totalWin: targetAmount }
            );

            this.handleCountupComplete();

            // Also explicitly snap the win summary text via a dedicated message so the
            // bitmapText above the reels is guaranteed to show the final value even if
            // the rich countup behavior is effectively instantaneous in turbo mode.
            const formattedTotalWin = Zen.CurrencyManager.formatWinDisplay( targetAmount, false );
            Zen.Message.postPriority(
                "Game.WinPresentation.Operations.SET_WIN_SUMMARY_TEXT",
                formattedTotalWin
            );

            // In turbo spin, complete immediately without any hold delay
            this.doPresentationComplete();
        }

        /**
         * Ensure the presentation is stopped and elements are restored to a known state and then
         * signal completion by calling the callback saved on start().
         */
        private doPresentationComplete(): void {
            this._actionQueue?.clear();

            if ( this._isAwaitingCountup ) {
                this._unblockCallback?.();
            }

            if ( !this._hasUpdatedTotalWin ) {
                this.handleCountupComplete();
            }

            this._completeCallback?.();
        }
    }

    // Register this factory
    Zen.Factory.register( WinCountupWinPresentationDriver, localDriverType );
}
