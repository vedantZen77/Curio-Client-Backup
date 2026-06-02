module Game {
    /**
     * Behavior that manages the transition to free spins
     */
    export class TransitionToFreeSpinsAction extends Zen.BaseAction {

        /**
         * MESSAGES
         *
         * TransitionToFreeSpins_FadeIn - Start the transition sequence
         *
         * TransitionToFreeSpins_FadeOut - Fade out the transition
         */

        private _actions: Zen.IActionQueue;
        private _freeSpinCount: number;
        private _initialDelay: number;
        private _isRefresh: boolean;
        private _winAmount: number;
        private _fromPickBonus: boolean;

        /**
         * Creates a new instance of this action
         * @param freeSpinCount The number of free spins for this bonus round
         * @param initialDelay the initial delay of the transition. Only applies if assets are loaded.
         * @param isRefresh Whether this transition is coming from a game refresh
         * @param winAmount The pre-existing win amount on entering the feature
         */
        public constructor( freeSpinCount: number, initialDelay: number, isRefresh: boolean, winAmount: number, fromPickBonus: boolean ) {
            super();

            this._actions = new Zen.ActionQueue( "TransitionToFreeSpins" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._freeSpinCount = freeSpinCount;
            this._initialDelay = initialDelay;
            this._isRefresh = isRefresh;
            this._winAmount = winAmount;
            this._fromPickBonus = fromPickBonus;
        }

        /**
         * Cleans up references held by this action.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.clear();
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Disable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, false ) );

            if ( this._freeSpinCount === undefined ) {
                this._freeSpinCount = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_AWARDED, "FreeSpins" );
            }

            this._actions.add( new Zen.MessagePostAction( FreeSpin.Operations.DO_SET_SPINS_AWARDED, { text: String( this._freeSpinCount ) }, true ) );
            this._actions.add( new SetFreeSpinsSpinCountMeterAction() );
            this._actions.add( new UpdateMultiplierAction() );

            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );

            if ( !this._isRefresh ) {

                if ( !this._fromPickBonus ) {
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.FREE_SPINS ) );
                }

                // Update background music layers based on game state.
                this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, undefined, true ) );

                this._actions.add( new Zen.MessagePostAction( Transition.Notifications.ON_PRESENT_TRIGGER_SYMBOLS ) );
                this._actions.add( new PresentTriggerSequencesAction() );

                const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig( gameState as string );
                const assetSets = Zen.LevelManager.getRequiredAssetsFromState( stateLevelInfo, true );
                this._actions.add( new Zen.Slots.StartFeatureTransitionAction( assetSets ) );

                // If defined, wait before the transition actually starts.
                if ( this._initialDelay !== undefined ) {
                    this._actions.add( new Zen.TimerSecondsAction( "BaseToFS_InitialDelay", this._initialDelay ) );
                }

                // Transition in FS elements.
                this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.FREE_SPINS ) );
                this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_TRANSITION_TO_FREE_SPINS ) );

                // The transition to free spins has completed.
                this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_COMPLETED ) );

                // Show the win amount when entering into free spins.
                this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT, {
                    text: Zen.CurrencyManager.formatWinDisplay( this._winAmount, false ),
                    value: this._winAmount
                }, true ) );

                // Performs all common updates to the console and free games when transitioning to FS.
                this._actions.add( new Zen.Slots.CompleteTransitionFromFeatureAction( true ) );

                if ( this._fromPickBonus ) {
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );
                }
            } else {
                // Show the win amount when refreshing into free spins.
                this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT, {
                    text: Zen.CurrencyManager.formatWinDisplay( this._winAmount, false ),
                    value: this._winAmount
                }, true ) );

                // Show the transition but in its final state, without intro.
                this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.FREE_SPINS ) );
                this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_REFRESH_TO_FREE_SPINS, undefined, true ) );
            }

            // Update the jackpot level.
            this._actions.add( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Ensure the spin button is in the right state.
            this._actions.add( new Zen.Console.SpinButtonReadyForInputAction( Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN ) );

            // Force an attract once the level has loaded.
            if ( !this._isRefresh ) {
                this._actions.add( new Zen.TimerSecondsAction( "delayBeforeForcingSpinButtonAttract", 0.5, () => {
                    Zen.Message.postPriority( Zen.Console.SpinButtonMessages.ATTRACT_CONTROL_FREESPIN_READY_TO_SPIN, { elapsedTime: 14.9 } );
                } ) );
            }

            // Enable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );

            // Have to callback to complete in order to detect when the internal queue ends.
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