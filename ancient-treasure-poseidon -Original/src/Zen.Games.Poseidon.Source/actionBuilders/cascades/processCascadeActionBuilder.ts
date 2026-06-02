module Game {

    /**
     * Interface for cascade data for SHOW_WAYS_PAY_INFO
     */
    export interface IWaysWinPayInfo {
        /**
         * Cascade data for the ways wins
         */
        cascades: Zen.Slots.ICascadeResult;
    }

    /**
     * An action builder which processes a single cascadeResult from the current spin. This handles to full sequencing
     * pertinent to the singular cascade, including its associated win presentation and state resets.
     */
    export class ProcessCascadeActionBuilder extends Zen.BaseActionBuilder {

        private _cascadeResult: Zen.Slots.ICascadeResult;
        private _cascadeIndex: number;
        private _isFinalActualCascade: boolean;

        /**
         * Creates a new ProcessCascadeAction.
         * @param actionQueue The action queue of the task to insert into.
         * @param cascadeResult The cascade result to process.
         * @param cascadeIndex The cascade index.
         * @param isFinalActualCascade Whether this cascade is the final actual cascade.
         */
        public constructor( actionQueue: Zen.IActionQueue, cascadeResult: Zen.Slots.ICascadeResult, cascadeIndex: number, isFinalActualCascade: boolean ) {

            super( actionQueue );

            this._cascadeResult = cascadeResult;
            this._cascadeIndex = cascadeIndex;
            this._isFinalActualCascade = isFinalActualCascade;

            /* DEBUG_START */
            this.debugParams = { cascadeResult, cascadeIndex };
            /* DEBUG_END */
        }

        /**
         * The build operation perform when the build conditions pass on execute.
         */
        protected buildOnConditionsPass(): void {

            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );

            // Disable the spin button during cascades. Remove this if the above is to be used.
            // Skipped in non-base game rounds since the spin button should already be hidden in those cases.
            if ( Zen.ArrayUtilities.contains( GameDataContainer.BASE_GAME_END_ROUND_STATES, gameState ) ) {
                this.put( new Zen.Console.SpinButtonNowSpinningAction( Zen.Console.SpinButtonStates.STATE_DISABLED, undefined, true ) );
            }

            // Add configured delays before win presentation.
            if ( this._cascadeIndex === 0 ) {
                this.put( new ApplyGameTimingAction( "delayBeforeInitialWinPresentation" ) );
            } else {
                this.put( new ApplyGameTimingAction( "delayBeforeCascadeWinPresentation" ) );
            }

            // Message for showing ways pay info
            const waysPayParcel: IWaysWinPayInfo = {
                cascades: this._cascadeResult,
            };
            this.put( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.SHOW_WAYS_PAY_INFO, waysPayParcel, true ) );

            this.processCascadeWinPresentation();

            // This clears the "quick stop was signalled" flag
            this.put( new Zen.MessagePostAction( Zen.Slots.SymbolMatrixInputs.RESET, undefined, true ) );

            this.put( new PerformConcurrentMatrixCascadesAction( this._cascadeResult, this._cascadeIndex ) );

            // Check for retriggers, which can only occur in these states.
            if ( gameState === GameStates.FREE_SPINS || gameState === GameStates.BONUS_STARTED_FREE_SPINS ) {

                // Start playing retrigger animation on retrigger symbols once enough have landed.
                const retriggerIndicesAtEndOfCascade = GameUtilities.getBonusMatrixScatterSymbolPositions( this._cascadeResult.endState );
                if ( retriggerIndicesAtEndOfCascade.length >= 3 ) {
                    this.put( new SetIndexedSymbolsToAnimationStateAction(
                        GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, SymbolAnimationStates.RETRIGGER, retriggerIndicesAtEndOfCascade ) );
                }
            }

            // Add a final win presentation action with no win contexts to finalize the presentation
            if ( this._isFinalActualCascade ) {

                const winContext = new WinPresentationContext();
                winContext.isRefresh = false;
                winContext.cascadeIndex = this._cascadeIndex;
                winContext.spinResult = spinResult;

                this.put( new ApplyGameTimingAction( "delayBeforeFinalCascadeCountup" ) );
                this.put( new WinPresentationAction( winContext ) );
            }
        }

        /**
         * Process a cascade result's win presentation.
         */
        private processCascadeWinPresentation(): void {

            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );

            // Trigger win presentation.
            const hasTriggerSequences = (
                Zen.Utilities.exists( this._cascadeResult.triggerSequences?.sequences ) &&
                this._cascadeResult.triggerSequences.sequences.length > 0
            );

            if ( spinResult.winAmount > 0 || hasTriggerSequences ) {

                // Show win presentation
                const winContext = new WinPresentationContext();
                winContext.isRefresh = false;
                winContext.triggerSequenceCollection = this._cascadeResult.triggerSequences;
                winContext.winSequenceCollection = this._cascadeResult.winSequences;
                winContext.cascadeIndex = this._cascadeIndex;
                winContext.spinResult = spinResult;

                this.put( new WinPresentationAction( winContext ) );
            }

            // Update the running win per cascade. Get the value, increment it, and set it.
            let runningWin = Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_WIN );
            let runningTotalWin = Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN );

            runningWin += this._cascadeResult.winAmount;
            runningTotalWin += this._cascadeResult.totalWinAmount;

            Zen.DataManager.setValue<number>( Zen.Slots.WinPresentationData.RUNNING_WIN, runningWin );
            Zen.DataManager.setValue<number>( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN, runningTotalWin );

            // Set win amount
            this.put( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN, runningWin, true ) );

            // Update the music layers based on the current game state and win amount
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, undefined, true ) );

            this.put( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR, undefined, true ) );
        }
    }
}
