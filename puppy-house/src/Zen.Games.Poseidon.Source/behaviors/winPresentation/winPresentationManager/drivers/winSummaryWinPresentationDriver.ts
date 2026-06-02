module Game {

    const localDriverType = "winSummaryWinPresentationDriver";

    /**
     * A strategy implementation for the win presentation that presents all win sequences for the configured duration,
     * the automatically completes after the given delay.
     *
     * The configurable parameters are:
     *
     * - `includeTriggers` **{boolean}**: TRUE will display trigger sequences as part of the summary. 
     *  FALSE will display the standard win sequences in the summary.  Default value is TRUE.
     *
     * - `timers` **{Dictionary\<WinPresentationTimers\>}**: Provides the initial delay and duration times for each
     *  presentation phase.  The default values for any phase's timer left unspecified are 0s for initial delay and
     *  1s for duration.  For this driver, only the "Wins" phase is relevant.
     * > Example format: `"Wins": { "initialDelay": 1, "duration": 2 }`
     */
    export class WinSummaryWinPresentationDriver implements IWinPresentationDriver {
        private _actionQueue: Zen.ActionQueue;
        private _unblockCallback: () => void;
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

            this._unblockCallback = undefined;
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
            this._unblockCallback = unblockCallback;
            this._completeCallback = completeCallback;

            // Cache the sequences to be displayed
            let sequenceSource: ( Zen.Slots.ISpinResult | Zen.Slots.ICascadeResult ) = context.spinResult;
            if ( context.cascadeIndex !== undefined && context.spinResult.cascades !== undefined ) {
                sequenceSource = context.spinResult.cascades[context.cascadeIndex];
            }

            this._sequences = sequenceSource.winSequences?.sequences ?? [];
            if ( this._includeTriggers ) {
                this._sequences = this._sequences.concat( sequenceSource.triggerSequences?.sequences ?? [] );
            }


            // Complete immediately if there are no win sequences to display
            if ( this._sequences.length === 0 ) {
                this.doPresentationComplete();
                return;
            }

            this._actionQueue = new Zen.ActionQueue( context.driverName );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            this.doInitializeSymbols();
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

            /**
             * Intentionally disabled for this game. See G47-1148.
             * 
             * This driver is essentially used purely to play the symbol explode animations and wait the appropriate duration
             * for that cascade phase. Allowing this driver to be interrupted was allowing clicks during autoplay/free spins 
             * to mechanically interrupt the explode phase, causing floating symbols to jump up too early and the explode sound
             * to play too early.
             * 
             * Given we want the explosion phase to be a fixed duration, it's safe to fix this by simply preventing this
             * handler from responding to interrupt attempts.
             */

            // this.doPresentationComplete();
        }

        /**
         * Perform necessary setup prior to displaying the win summary.
         */
        private doInitializeSymbols(): void {

            this._actionQueue.clear();

            this._actionQueue.add( new Zen.CallbackAction( this.doDisplayWinSummary.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Returns true when turbo/skip-duration mode is active (base game DO_TURBO_SPIN, forced turbo, or free spins with TURBO_SPIN).
         * Used so free spins cascade win summary does not block for the full duration when user has turbo on.
         */
        private isTurboActive(): boolean {
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN ) === true ) {
                return true;
            }
            if ( Zen.DataManager.getValue<boolean>( General.Data.FORCED_TURBO_ACTIVE ) === true ) {
                return true;
            }
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const freeSpinsStates = [
                GameStates.FREE_SPINS,
                GameStates.SUPER_FREE_SPINS,
                GameStates.MAX_FREE_SPINS,
                GameStates.BONUS_STARTED_FREE_SPINS,
                GameStates.BONUS_ACTIVE_FREE_SPINS,
            ];
            if ( freeSpinsStates.indexOf( gameState ) >= 0 &&
                Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN ) === true ) {
                return true;
            }
            return false;
        }

        /**
         * Presents the win summary once and then completes.
         */
        private doDisplayWinSummary(): void {

            this._actionQueue.clear();

            const currentFeature = Zen.DataManager.getValue<GameFeature>( General.Data.CURRENT_FEATURE );
            let timers: WinPresentationTimers = this._timers[String( currentFeature )] ?? this._timers["Wins"];
            if ( this.isTurboActive() ) {
                timers = { initialDelay: 0, duration: 0 } as WinPresentationTimers;
            }
            this._actionQueue.add( new WinSummaryPhaseAction( this._sequences, timers ) );

            this._actionQueue.add( new Zen.CallbackAction( this.doPresentationComplete.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Ensure the presentation is stopped and elements are restored to a known state and then
         * signal completion by calling the callback saved on start().
         */
        private doPresentationComplete(): void {
            this._actionQueue.clear();

            this._unblockCallback?.();
            this._completeCallback?.();
        }
    }

    // Register this factory
    Zen.Factory.register( WinSummaryWinPresentationDriver, localDriverType );
}
