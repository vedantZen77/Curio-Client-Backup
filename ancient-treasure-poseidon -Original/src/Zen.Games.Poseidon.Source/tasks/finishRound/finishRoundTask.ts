module Game {

    /**
     * The FinishRoundTask is executed when a round has been started and a response has been received.
     * Usually the FinishRoundTask is responsible for stopping the reels and everything else from there on.
     */
    export class FinishRoundTask extends Zen.Slots.BaseFinishRoundTask<FinishRoundTaskConfig> {

        /**
         * The data context representing the round being completely.
         * This is generated anew each time the task starts.
         */
        protected _roundContext: FinishRoundContext;

        /**
         * Creates a new FinishRoundTask.
         * @param config The configuration to use for this task.
         */
        public constructor( config: FinishRoundTaskConfig ) {
            super( config );
        }

        /**
         * Starts this task.
         * @param onComplete Callback that can be invoked when this task has completed.
         */
        public start( onComplete: Zen.BaseTaskCompleteCallback ): void {
            this.clear();

            // Get the spin result and validate that it exists.
            this._roundContext = new FinishRoundContext( this._config );

            // Clear win interrupt state
            this.add( new Zen.SetDataAction<boolean>( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, undefined ) );

            // Run the anticipation setup.
            this.add( new AnticipationSetupActionBuilder( this._roundContext ) );

            // Wait for stop conditions to be met
            this.add( new Zen.Console.WaitForSpinStopConditionsAction(
                this.getSpinPadding(),
                Zen.DataManager.getValue<Zen.Slots.SpinInformation>( Zen.Slots.GameData.SPIN_INFO )
            ) );

            // Find the index of the final actual cascade
            let finalActualCascadeIndex: number;
            if ( this._roundContext.spinResult.cascades ) {
                for ( let index = 0; index < this._roundContext.spinResult.cascades.length; ++index ) {
                    const cascadeResult = this._roundContext.spinResult.cascades[index];
                    if ( this.isValidCascade( cascadeResult ) ) {
                        finalActualCascadeIndex = index;
                    }
                }
            }

            // Set the reel stops
            this.add( new Zen.Slots.SetReelTargetsAction( GameDataContainer.SYMBOL_MATRIX_NAME, GameUtilities.getMainReelSymbols( "initialState" ) ) );

            // Tell the reels to begin the stop sequence.
            this.add( new StopSpinningReelsAction( GameDataContainer.SYMBOL_MATRIX_NAME, this._roundContext.spinResult ) );

            // We can also notify about the spin stop here since it won't happen in a ProcessCascadeActionBuilder.
            this.add( new Zen.Slots.SendSpinStopAction() );
            this.add( new Zen.SetDataAction( Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD, undefined ) );

            // Collect any jackpot tokens.
            this.add( new FlagTokensForCollectionAction() );

            // Set total win amount before the win presentation.
            this.add( new Zen.SetDataAction<number>( Zen.Slots.WinPresentationData.WIN_AMOUNT_SHOWN, 0 ) );

            // If there is a win presentation to be shown, send the corresponding event that it's starting
            this.add( new Zen.MessagePostAction( Zen.Slots.ReelMessage.WIN_PRESENTATION_START, this._roundContext.spinResult ) );

            // Notify that the reels have stopped.
            this.add( new Zen.MessagePostAction( General.Notifications.ON_REEL_SPIN_STOPPED, undefined, true ) );

            // Process cascade results
            const cascades = this._roundContext.spinResult.cascades;
            if ( cascades ) {

                // Process individual cascade
                for ( let index = 0; index < cascades.length; ++index ) {

                    const cascadeResult = cascades[index];
                    if ( this.isValidCascade( cascadeResult ) ) {

                        const isFinalActualCascade = ( index === finalActualCascadeIndex );
                        this.add( new ProcessCascadeActionBuilder( this._actions, cascadeResult, index, isFinalActualCascade ) );
                    }
                }
            }

            if ( finalActualCascadeIndex === undefined ) {

                // If there were no actual cascades (no wins), refresh the free spins total win amount (since it
                // didn't get refreshed within ProcessCascadeActionBuilder).
                // This ensures that if free spins is triggered from a spin that had no wins, the value is properly zeroed
                // out when entering free spins.
                this.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT, {
                    text: Zen.CurrencyManager.formatWinDisplay( this._roundContext.spinResult.totalWinAmount, false ),
                    value: this._roundContext.spinResult.totalWinAmount
                } ) );
            }

            // Handle retrigger, if appropriate
            const freeSpinsAdded = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_ADDED );
            if (
                ( this._roundContext.gameState === GameStates.FREE_SPINS || this._roundContext.gameState === GameStates.BONUS_STARTED_FREE_SPINS ) &&
                freeSpinsAdded > 0
            ) {
                this.add( new RetriggerAction( freeSpinsAdded ) );
            }

            this.add( new SetSymbolsToAnimationStateAction( GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );
            this.add( new SetSymbolsToAnimationStateAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );

            this.processWinPresentation( this._roundContext.gameState, this._roundContext.spinResult );

            // Send message ending win presentation. This should be sent even if there wasn't any actual win presentation to be shown.
            this.add( new Zen.MessagePostAction( Zen.Slots.ReelMessage.WIN_PRESENTATION_END, this._roundContext.spinResult.totalWinAmount ) );

            // Add the post-win presentation action builder if one exists for this game state.
            if ( ActionBuilders.POST_WIN_PRESENTATION[this._roundContext.gameState] !== undefined ) {
                this.add( new ActionBuilders.POST_WIN_PRESENTATION[this._roundContext.gameState]( this._roundContext ) );
            }

            // Evaluate for the jackpot trigger.
            this.add( new EvaluateJackpotActionBuilder( this._actions ) );
            this.add( new Zen.MessageListenAction( Zen.Slots.Jackpot.JackpotMessages.JACKPOT_COMPLETED ) );

            // Ensure the console is in the proper state.
            this.add( new UpdateConsoleStateAction() );

            // Set spin button state, and perform automatic spin when applicable (autoplay, free spins)
            this.add( new ActionBuilders.FINISH_ROUND[this._roundContext.gameState]( this._roundContext ) );

            // Complete.
            this.add( new Zen.TaskCompleteAction( onComplete, this ) );

            // Execute the action queue.
            this.execute();
        }

        /**
         * Process a spin result's win presentation
         * @param gameState The active game state at the time the task was started.
         * @param spinResult The spin result for this round.
         */
        protected processWinPresentation( gameState: string, spinResult: Zen.Slots.ISpinResult ): void {
            this.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT,
                { text: spinResult.winAmount }, true ) );

            // No count up, so just force the balance update
            if ( spinResult.winAmount === 0 ) {
                this.add( new Zen.MessagePostAction( Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE, undefined, true ) );
            }

            // We don't want to re-enable the controls yet if we're going to transition out of free spins.
            if ( gameState === GameStates.BASE_GAME ) {

                // Clear win presentation after a free games offer ends.
                const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
                if ( Zen.Utilities.exists( currentFreeGameOffer ) && currentFreeGameOffer.gamesRemaining === 0 ) {
                    this.add( new Zen.MessagePostAction( WinPresentation.Operations.DO_CLEAR_PRESENTATION, undefined, true ) );
                }
            }
        }

        /**
         * Determines the amount of extra padding to add to the spin time.
         */
        private getSpinPadding(): number {
            const doQuickSpinOrQuickStop: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_QUICK_STOP_OR_QUICK_SPIN );
            const valueKey: ( keyof IGameTimings ) = ( doQuickSpinOrQuickStop ? "quickSpinTimePadding" : "spinTimePadding" );
            return GameDataContainer.timings[valueKey];
        }

        /**
         * Indicates whether or not the given cascade result is a "valid" cascade for which we should perform cascade operations.
         * For cascades which trigger free spins we won't have the data required to actually perform the cascade until the feature
         * completes, which is why this additional check is necessary.
         * @param cascadeResult The cascade result whose validity will be checked.
         */
        private isValidCascade( cascadeResult: Zen.Slots.ICascadeResult ): boolean {
            return Zen.Utilities.exists( cascadeResult.addedSymbols );
        }
    }
}