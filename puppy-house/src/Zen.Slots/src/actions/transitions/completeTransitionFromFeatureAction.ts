module Zen.Slots {

    /**
     * Action that completes a transition from a feature to either base game or free spins by fading in the feature console.
     */
    export class CompleteTransitionFromFeatureAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _isFreeSpins: boolean;
        private _preventSpinEnable: boolean;
        private _doFreeGames: boolean;
        private _waitForConsoleFade: boolean;
        private _targetSpinState: Zen.Console.SpinButtonStates;

        /**
         * Creates a new instance of this action
         * @param isFreeSpins (Optional) TRUE if we're going to a free spins console
         * @param preventSpinEnable (Optional) TRUE to prevent the spin button from enabling during transition. Use if something else will handle the spin
         *  button later.
         * @param doFreeGames (Optional) Whether to do the free games actions.
         * @param waitForConsoleFade (Optional) Should this action listen for the console fade in message before continuing?
         *  This is false in certain respin situtions with static spin transitions to make everything more responsive. Defaults to true.
         * @param targetSpinState (Optional) The state to use if the spin button can't be enabled. Defaults to the disabled state.
         */
        public constructor(
            isFreeSpins?: boolean,
            preventSpinEnable?: boolean,
            doFreeGames?: boolean,
            waitForConsoleFade: boolean = true,
            targetSpinState: Zen.Console.SpinButtonStates = Zen.Console.SpinButtonStates.STATE_DISABLED
        ) {
            super();

            this._actions = new Zen.ActionQueue( "CompleteTransitionFromFeature" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */

            this._isFreeSpins = Boolean( isFreeSpins );
            this._preventSpinEnable = Boolean( preventSpinEnable );
            this._waitForConsoleFade = waitForConsoleFade;
            this._targetSpinState = targetSpinState;

            // If undefined, to maintain backward compatibility, will define it based on whether it's free spins or not
            if ( doFreeGames === undefined ) {
                this._doFreeGames = !this._isFreeSpins;
            } else {
                this._doFreeGames = Boolean( doFreeGames );
            }

            /* DEBUG_START */
            this.debugParams = {
                isFreeSpins: this._isFreeSpins,
                preventSpinEnable: this._preventSpinEnable,
                doFreeGames: this._doFreeGames,
                waitForConsoleFade: this._waitForConsoleFade
            };
            /* DEBUG_END */
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            if ( Utilities.exists( this._actions ) ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            this._actions.clear();

            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BUTTERFLY, undefined, true ) );
            if ( this._isFreeSpins ) {
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_FREESPINS, undefined, true ) );
            } else {
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE, undefined, true ) );
            }

            this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.DISABLE_SPIN_BUTTON ) );

            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_FEATURE_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.FADE_IN_CONSOLE ) );

            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

            if ( this._doFreeGames ) {

                // Conditionally update free games counter and console state
                this._actions.add( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );

                // Free games check and rubbish bin visibility handling
                this._actions.add( new Zen.Slots.FreeGamesAction() );
            }

            // Immediately show the button in the target state (disabled by default) if configured to prevent it from enabling.
            if ( this._preventSpinEnable ) {
                this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                    { newState: this._targetSpinState }, true ) );
            }

            if ( this._waitForConsoleFade ) {
                this._actions.add( new Zen.MessageListenAction( Zen.Console.ConsoleMessage.FADE_IN_CONSOLE_COMPLETE ) );
            }

            // Set ready to spin if not prevented.
            if ( this._preventSpinEnable !== true ) {
                this._actions.add( new Zen.Console.SpinButtonReadyForInputAction() );

                this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.ENABLE_SPIN_BUTTON ) );

                let allowedStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
                this._actions.add( new Zen.Console.EnableConsoleControlsAction( allowedStates ) );
            }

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