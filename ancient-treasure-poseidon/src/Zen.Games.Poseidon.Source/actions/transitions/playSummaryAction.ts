module Game {

    /**
     * Action to play the summary presentation
     */
    export class PlaySummaryAction extends Zen.BaseAction {
        private _actions: Zen.InterruptibleActionQueue;
        private _summaryType: GameFeature;
        private _winAmount: number;
        private _winMultiple: number;
        private _doCountup: boolean;

        /**
         * Creates a new instance of this action
         * @param winAmount The numerical win value for formatting the win display.
         * @param summaryType The type of summary to be triggered.
         * @param doCountup (Optional) Whether or not the win value should count up rather than snap to its final value.
         *  Default false.
         */
        public constructor( winAmount: number, summaryType: GameFeature, doCountup: boolean = false ) {
            super();

            this._actions = new Zen.InterruptibleActionQueue( "SummaryPresentation" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._winAmount = winAmount;
            this._summaryType = summaryType;
            this._doCountup = doCountup;
            this._winMultiple = ( winAmount / Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE ) );
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            if ( Zen.Utilities.exists( this._actions ) ) {
                this._actions.destroy();
                this._actions = undefined;
            }

            super.destroy();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            const isRefresh: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH );
            const hasProgressive = Zen.DataManager.getValue<boolean>( Zen.Slots.ProgressiveData.HAS_PROGRESSIVE ) ?? false;
            const snapToSummary: boolean = ( isRefresh && gameState !== GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME );

            this._actions.add( new Zen.MessagePostAction( "HIDE_CONTINUE_BUTTON", undefined, true ) );

            // Transition out the console, waiting for transition assets to be loaded if needed.
            const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig( gameState as string );
            const assetSets = Zen.LevelManager.getRequiredAssetsFromState( stateLevelInfo, true );
            this._actions.add( new Zen.Slots.StartFeatureTransitionAction( assetSets, !isRefresh, false ) );

            // After the console fades out, swap to the "tap to continue" console state.
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BUTTERFLY, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_FEATURE_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE_EXIT, undefined, true ) );

            // Initial trigger message to bring in summary elements.
            const genericSummaryMessage = ( snapToSummary ? Transition.Notifications.ON_PLAY_SUMMARY_REFRESH : Transition.Notifications.ON_PLAY_SUMMARY );
            let featureSummaryMessage: string;

            if ( this._summaryType === GameFeature.FREE_SPINS ) {
                if ( this._winAmount > 0 ) {
                    featureSummaryMessage = ( snapToSummary ?
                        Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH : Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY
                    );
                } else {
                    featureSummaryMessage = ( snapToSummary ?
                        Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN : Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN
                    );
                }
            } else {

                // If this is in practice mode and we hit a progressive summary, show that message instead of the numerical value.
                const isPracticeMode: boolean = Zen.DataManager.getValue( Zen.Slots.ClientData.IS_PRACTICE_MODE );
                if ( isPracticeMode && hasProgressive ) {
                    Zen.Message.postPriority( Jackpot.Operations.DO_SHOW_PROGRESSIVE_DEMO_TEXT );
                }

                featureSummaryMessage = ( snapToSummary ?
                    Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_REFRESH : Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY
                );
            }
             // Mark free spins summary active so winSummaryValueContainer stays hidden (including when feature summary countup runs or is interrupted).
            if ( this._summaryType === GameFeature.FREE_SPINS ) {
                this._actions.add( new Zen.SetDataAction( General.Data.FREE_SPINS_SUMMARY_ACTIVE, true ) );
            }
            this._actions.add( new Zen.MessagePostAction( [genericSummaryMessage, featureSummaryMessage], undefined, true ) );

            // Set up the winnings to be displayed where appropriate.
            if ( this._doCountup && this._winMultiple > 1 ) {
                this._actions.add( new Zen.SetDataAction( Zen.Slots.WinPresentationData.WIN_AMOUNT_SHOWN, this._winAmount ) );
                this._actions.add( new StartWinCountupAction( this._winAmount, 0, Countup.Operations.DO_START_SUMMARY_COUNTUP ) );
                this._actions.add( new Zen.MessageListenAction( Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE ) );
            } else {
                let winToDisplay = this._winAmount;

                // For bonus summaries, we only want to show the bonus winnings. In free spins show the total given.
                if ( this._summaryType === GameFeature.PICK_BONUS ) {
                    winToDisplay -= Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_WIN );
                }

                this._actions.add( new Zen.MessagePostAction(
                    Transition.Operations.DO_SET_SUMMARY_AWARD_TEXT,
                    { text: Zen.CurrencyManager.formatWinDisplay( winToDisplay, false ) }
                ) );

                // Update the balance in non-refresh scenarios.
                // Remove the per-spin running win as it should have already been accounted for in the balance.
                if ( !isRefresh ) {
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_INCREMENT_WIN, winToDisplay, true ) );
                }
            }

            // Update the console now. This will cause it to appropriately not update until after the countup if one was performed above.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: this._winAmount }, true ) );
            this._actions.add( new ApplyGameTimingAction( "summaryTextDelay" ) );

            // Issue a manual request for new progressive data. Don't wait on the response.
            // This will update the meters as soon as the response is received. This must be done here
            // to prevent the update happening before the jackpot win is displayed.
            if ( this._summaryType === GameFeature.PICK_BONUS && hasProgressive ) {

                // Display and wait for the Mega Win notification, if necessary
                this._actions.add( new MegaWinNotificationAction() );

                this._actions.add( new Zen.ServerRequestAction( Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO ) );
            }

            // Bring the console in now that it's time to display the summary.
            // These actions are skipped if the GAME_AREA_CLICKED comes in early (e.g. during the timing delay below).
            this._actions.addInterruptEnable();
            this._actions.addNotInterrupted( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.FADE_IN_CONSOLE ) );

            this._actions.addNotInterrupted( new Zen.MessagePostAction( "SHOW_CONTINUE_BUTTON" ) );
            const interruptList: string[] = [
                General.Notifications.ON_GAME_AREA_CLICKED,
                "CONTINUE_CLICKED"
            ];
            this._actions.addNotInterrupted( new Zen.MessageListenAction( interruptList ) );
            for ( let code of interruptList ) {
                this.subscribe( code, () => this._actions.interrupt() );
            }
            this._actions.add( new Zen.MessagePostAction( "HIDE_CONTINUE_BUTTON", undefined, true ) );

            // Clear free spins summary flag so winSummaryValueContainer can show again when back in game.
            if ( this._summaryType === GameFeature.FREE_SPINS ) {
                this._actions.add( new Zen.SetDataAction( General.Data.FREE_SPINS_SUMMARY_ACTIVE, false ) );
            }

            // Play the summary outro now that it has been dismissed.
            const summaryOutroMessage = ( this._summaryType === GameFeature.FREE_SPINS ?
                Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO : Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_OUTRO
            );
            this._actions.add( new Zen.MessagePostAction( [Transition.Notifications.ON_PLAY_SUMMARY_OUTRO, summaryOutroMessage] ) );

            // Transition out the console, waiting for assets for the current game state if needed.
            const fadeOutConsole = ( !isRefresh || gameState === GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME );
            this._actions.add( new Zen.Slots.StartFeatureTransitionAction( undefined, fadeOutConsole, false ) );

            // Bring the console back in to the correct state. Note that this doesn't fade the console in.
            // Areas using this action should fade the console in at the appropriate time (when their transition completes).
            this._actions.add( new RestoreBaseConsoleAction() );

            // Complete.
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actions.execute();
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }
    }
}