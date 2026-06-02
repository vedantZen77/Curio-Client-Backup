/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Behavior that manages the FreeSpins-to-Base transition
     */
    export class TransitionToBaseAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _winAmount: number;

        /**
         * Creates a new instance of this action
         * @param winAmount The amount won this round
         * @param initialDelay (Optional) the initial delay of the transition. Only applies if assets are loaded.
         */
        public constructor( winAmount: number ) {
            super();

            this._actions = new Zen.ActionQueue( "TransitionToBase" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._winAmount = winAmount;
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

            const gameState = Zen.DataManager.getValue<GameStates>( Zen.Slots.GameServiceData.GAME_STATE );
            const isRefresh = (
                Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH ) &&
                gameState !== GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME
            );

            // Tell casino adapter that the feature is done
            switch ( gameState ) {
                case GameStates.BONUS_COMPLETE_FREE_SPINS:
                case GameStates.BONUS_COMPLETE_BASE_GAME:
                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );
                    break;
            }

            // Disable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, false ) );

            // Start with a delay, if one was given.
            if ( !isRefresh ) {
                this._actions.add( new ApplyGameTimingAction( "transitionToBaseDelay" ) );
            }

            // Clear win cycle when transitioning to base game.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, "Transition" ) );

            // Update the jackpot level.
            this._actions.add( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Summary screen
            this._actions.add( new PlaySummaryAction( this._winAmount, GameFeature.FREE_SPINS, !isRefresh ) );

            // Reset the multiplier.
            this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, 1 ) );

            // Update the balance
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE, undefined, true ) );

            // Transition back to base
            this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );
            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_TRANSITION_TO_BASE ) );

            // The transition back to base has completed.
            this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_TRANSITION_TO_BASE_COMPLETED ) );

            // Tell casino adapter that the feature is done
            switch ( gameState ) {
                case GameStates.FREE_SPINS_COMPLETE:
                case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
                    this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.FREE_SPINS, true ) );
                    break;
            }

            // Update background music layers based on game state.
            // parcel.context is used in the music layer conditions to indicate that this music layer trigger is ignoring the free spins
            // game state, meaning we should swap back to base game music despite the game state still being for free spins complete.
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, { context: { ignoreFreeSpinsState: true } }, true ) );

            // Performs all common updates to the console and free games when transitioning to base
            this._actions.add( new Zen.Slots.CompleteTransitionFromFeatureAction(
                false,
                undefined,
                !isRefresh
            ) );

            // Enable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );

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