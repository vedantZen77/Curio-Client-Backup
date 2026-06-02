module Game {

    /**
     * Sequence the transition out of the pick bonus.
     */
    export class TransitionFromPickBonusAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "TransitionFromPickBonus" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            if ( Zen.Utilities.exists( this._actions ) ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            const isRefresh: boolean = Zen.DataManager.getValue( Zen.Slots.GameData.IS_REFRESH );

            // When this is executed in a refresh case, we can assume we're resuming into a bonus summary.
            // Force the game to visibly be in the bonus state, and bring in the feature console.
            if ( isRefresh ) {
                this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_REFRESH_TO_PICK_BONUS, true, true ) );
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE, undefined, true ) );
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE, undefined, true ) );
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

                this._actions.add( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_START, true, true ) );
                this._actions.add( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE, true, true ) );
            } else {

                // In this case we're transitioning out of the bonus naturally rather than refreshing into a completed one.
                // We want the bonus winnings to be added to the balance, so set the running win to already include those from cascades.
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.RUNNING_WIN, GameUtilities.getCascadesWinAmount() );

                // If defined, wait to play transition animations/effects
                this._actions.add( new ApplyGameTimingAction( "transitionFromPickBonusDelay" ) );
            }

            // Disable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, false ) );

            // Reset the pot collect
            this._actions.add( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL ) );
            this._actions.add( new Zen.MessagePostAction( Transition.Notifications.ON_RESET_POT_COLLECT ) );

            // Present the pick bonus summary screen.
            this._actions.add( new PlaySummaryAction( GameUtilities.getSpinWinAmount( gameState ), GameFeature.PICK_BONUS ) );

            // Transition music for the base level
            // parcel.context is used in the music layer conditions to indicate that this music layer trigger is occurring after the 
            // summary, meaning we should swap back to the current feature's music despite the game state being bonus complete.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, { context: { postBonusSummary: true } }, true ) );

            // Update the balance
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE, undefined, true ) );

            // Start the transition animations/effects
            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_TRANSITION_FROM_PICK_BONUS ) );

            // Wait until the pick bonus sliding container has finished its transition
            this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_TRANSITION_FROM_PICK_BONUS_COMPLETED ) );

            // Reset the pick bonus manager
            this._actions.add( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.RESET_STATE, undefined, true ) );

            // Fade the console back in and enable it if we don't still have to do the second transition to base.
            if ( gameState !== GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME ) {
                const isFreeSpins = ( gameState !== GameStates.BONUS_COMPLETE_BASE_GAME );
                this._actions.add( new Zen.Slots.CompleteTransitionFromFeatureAction( isFreeSpins, !isFreeSpins, false ) );

                // Enable game playability.
                this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );
            }

            // Have to callback to complete in order to detect when the internal queue ends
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