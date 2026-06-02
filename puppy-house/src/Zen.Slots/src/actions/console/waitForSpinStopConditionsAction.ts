module Zen.Console {

    /**
     * Manages when the spin should actually terminate. Must be called after a packet
     * is received, and if there is no minimum spin time or sufficient time has elapsed
     * it exits immediately. The reel stop should be called immediately after this action.
     */
    export class WaitForSpinStopConditionsAction extends Zen.BaseAction {

        private _spinStopTimerName: string;
        private _spinStopTime: number;
        private _spinInfo: Zen.Slots.SpinInformation;
        private _stopOnResponseData: any;

        /**
         * Creates a new WaitForSpinStopConditions instance.
         * @param spinStopTime The amount of time in seconds the reels take to stop. This is subtracted from the total
         * minimum spin time to determine the amount of time to wait before stopping the reels.
         * @param spinInfo The spin information, used to determine if this action should wait.
         */
        public constructor( spinStopTime: number, spinInfo: Zen.Slots.SpinInformation ) {
            super();
            this._spinStopTime = spinStopTime;
            this._spinInfo = spinInfo;
            this._stopOnResponseData = Zen.DataManager.getValue<any>( RuleSetData.VALUE, "stopOnResponse" );

            /* DEBUG_START */
            this.debugParams = { spinStopTime, spinInfo };
            /* DEBUG_END */
        }

        /**
         * Executes this action
         */
        public execute(): void {

            const globalMinimumSpinTime = Zen.Engine.getConfigSetting<number>( "globalMinimumSpinTime", 0.0 );
            let minimumStopTime = Zen.DataManager.getValue<number>( Zen.Slots.ClientData.MINIMUM_SPIN_TIME );

            // Immediately complete if the current spin method is configured to stop on response in the ruleset.
            if ( this.shouldImmediatelyStopOnResponse() ) {
                minimumStopTime = Math.min( minimumStopTime, globalMinimumSpinTime );
            }

            // Get configured minimum stop time. Use supplied default if not set (0).
            if ( minimumStopTime <= 0 ) {
                this.complete();
                return;
            }

            // Derive remaining time, accounting for response
            const elapsedTime = Zen.DataManager.getValue<number>( Zen.Console.SpinData.SPIN_TIME_ELAPSED );
            if ( isNaN( elapsedTime ) ) {
                this.complete();
                return;
            }

            zenDiagnostics.debug( `*** SpinTiming - Calculated spin time: ${minimumStopTime}, elapsed:${elapsedTime}, stopTime: ${this._spinStopTime}` );
            let timeToDelayStop = minimumStopTime - elapsedTime - this._spinStopTime;
            timeToDelayStop = this.getTimeToDelayStop( timeToDelayStop );

            // If spin time remains, then perform the wait. Otherwise, skip it.
            if ( timeToDelayStop > 0 ) {

                Zen.Message.postPriority( Zen.Console.SpinMessage.SPIN_TIMER, SpinTiming.TIME_WAIT );
                zenDiagnostics.debug( "*** SpinTiming - Delaying for: " + String( timeToDelayStop ) );

                // Listen for quick stop
                if ( Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_STOP_AVAILABLE ) ) {
                    this.subscribe( Zen.Slots.ReelMessage.SIGNAL_QUICK_STOP, this.onQuickStop.bind( this ) );
                }

                // Always listen for quick spin being enabled
                if ( ( this._stopOnResponseData !== undefined ) && ( this._stopOnResponseData.quickSpin === true ) ) {
                    this.subscribe( Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED, this.onQuickSpinEnabled.bind( this ) );
                }

                // Set natural timeout before the spin should stop without any user input
                this._spinStopTimerName = Zen.TimerManager.startUniqueTimer( "WaitForSpinStopConditions", timeToDelayStop, this.onTimerComplete.bind( this ) );

            } else {
                this.complete();
            }
        }

        /**
         * Completes this action
         */
        public complete(): void {
            Zen.Message.postPriority( Zen.Console.SpinMessage.SPIN_TIMER, SpinTiming.TIME_STOP_BEGUN );
            super.complete();
        }

        /**
         * Gets the actual time to delay the stop, based on the calculated time.
         * Default behavior is to return this unmodified.
         * This method can be overridden in a derived class to modify the delay time.
         * @param defaultTimeToDelayStop The default calculated time to delay the stop
         * @returns The actual time to delay the stop
         */
        protected getTimeToDelayStop( defaultTimeToDelayStop: number ): number {
            return defaultTimeToDelayStop;
        }

        /**
         * Message: User requested quick stop.
         * @param msg
         */
        private onQuickStop( msg: Zen.IMessage ): boolean {
            Zen.TimerManager.stopTimer( this._spinStopTimerName );
            this.complete();
            return true;
        }

        /**
         * Message: User enabled quick spin.
         * @param msg
         */
        private onQuickSpinEnabled( msg: Zen.IMessage ): boolean {
            return this.onQuickStop( msg );
        }

        /**
         * Timer: Natural timeout reached.
         */
        private onTimerComplete(): void {
            this.complete();
        }

        /**
         * Reads the ruleset and returns TRUE if the current spin method is configured to stop immediately on response.
         */
        private shouldImmediatelyStopOnResponse(): boolean {
            if ( this._stopOnResponseData !== undefined ) {
                const quickSpin: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_QUICK_SPIN );
                let quickStop: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SymbolsData.QUICK_STOP_REQUESTED );
                const quickStopAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_STOP_AVAILABLE );
                if ( !quickStopAllowed ) {
                    quickStop = false;
                }
                if ( this._spinInfo && ( this._spinInfo.spinMethod === Zen.Slots.SpinMethod.FREE_SPINS ) ) {
                    return Boolean( this._stopOnResponseData.freeSpins );
                } else if ( quickSpin || quickStop ) {
                    return Boolean( this._stopOnResponseData.quickSpin );
                } else {
                    return Boolean( this._stopOnResponseData.normal );
                }
            }

            return false;
        }
    }
}