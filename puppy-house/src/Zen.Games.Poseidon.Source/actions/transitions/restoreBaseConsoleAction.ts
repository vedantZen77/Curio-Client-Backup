module Game {

    /**
     * Action that swaps the feature exit console withthe base and fades it in.  This is basically
     * CompleteTransitionFromFeatureAction without the parameters and to handle HIDE_FEATURE_CONSOLE_EXIT.
     */
    export class RestoreBaseConsoleAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "CrossfadeConsole" );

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

            this._actions.clear();

            // Update console state
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BUTTERFLY, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.DISABLE_SPIN_BUTTON ) );

            // Update which console should be shown
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_FEATURE_CONSOLE_EXIT, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

            this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                { newState: Zen.Console.SpinButtonStates.STATE_DISABLED }, true ) );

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