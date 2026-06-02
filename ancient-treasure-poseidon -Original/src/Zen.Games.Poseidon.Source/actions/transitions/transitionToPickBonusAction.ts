module Game {

    /**
     * Sequences the transition into the pick bonus.
     */
    export class TransitionToPickBonusAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "TransitionToPickBonus" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            // Tell casino adapter that the feature is starting
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.PICK_BONUS ) );

            /// Edge case: Triggered both FS and pick bonus on the same spin
            const freeSpinsAwarded = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_AWARDED, "FreeSpins" );
            const freeSpinsRemaining = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_REMAINING, "FreeSpins" );
            if ( ( freeSpinsAwarded > 0 ) && ( freeSpinsAwarded === freeSpinsRemaining ) ) {
                // Triggered pick bonus and free spins on same spin
                this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.FREE_SPINS ) );
            }

            // Disable all console controls
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.DISABLE_SPIN_BUTTON ) );
            this._actions.add( new Zen.MessagePostAction(
                Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE, { newState: Zen.Console.SpinButtonStates.TRANSITION_SNAP_TO_DISABLED_SPIN_ANIMATION }
            ) );
            this._actions.add( new Zen.MessagePostAction(
                Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE, { newState: Zen.Console.SpinButtonStates.STATE_DISABLED }
            ) );

            // Disable game playability.
            this._actions.add( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, false ) );

            // Disable spin button, fade the console, and wait for pick bonus assets if needed.
            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig( gameState as string );

            let assetSets = Zen.LevelManager.getRequiredAssetsFromState( stateLevelInfo, true ) ?? [];
            if ( freeSpinsAwarded > 0 ) {
                if (
                    !Zen.AssetManager.isAssetSetLoaded( Game.AssetSetNames.FREE_SPINS_PREREQ ) &&
                    ( assetSets.indexOf( Game.AssetSetNames.FREE_SPINS_PREREQ ) < 0 )
                ) {
                    assetSets.push( Game.AssetSetNames.FREE_SPINS_PREREQ );
                }

                if (
                    !Zen.AssetManager.isAssetSetLoaded( Game.AssetSetNames.FREE_SPINS ) &&
                    ( assetSets.indexOf( Game.AssetSetNames.FREE_SPINS ) < 0 )
                ) {
                    assetSets.push( Game.AssetSetNames.FREE_SPINS );
                }
            }
            this._actions.add( new Zen.Slots.StartFeatureTransitionAction( assetSets ) );

            // Apply the potentially configured start delay.
            this._actions.add( new ApplyGameTimingAction( "transitionToPickBonusDelay" ) );

            // Initiate the pick bonus manager (and immediately snap pick item states)
            this._actions.add( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_START, false, true ) );

            // Transition music for the pick bonus level
            this._actions.add( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, undefined, true ) );

            // Start the transition animations/effects
            this._actions.add( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.PICK_BONUS ) );
            this._actions.add( new Zen.MessagePostAction( Transition.Operations.DO_TRANSITION_TO_PICK_BONUS ) );

            // Wait until the pick bonus sliding container has finished its transition
            this._actions.add( new Zen.MessageListenAction( Transition.Notifications.ON_TRANSITION_TO_PICK_BONUS_COMPLETED ) );

            // Transition the console to the bonus state.
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

            // Performs all common updates to the console when transitioning; free games is not handled here
            this._actions.add( new Zen.Slots.CompleteTransitionToFeatureAction() );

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