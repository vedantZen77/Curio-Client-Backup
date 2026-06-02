module Zen.Slots {

    /**
     * Action that completes a transition to a feature by fading in the feature console.
     */
    export class CompleteTransitionToFeatureAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "CompleteTransitionToFeature" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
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

            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BUTTERFLY, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.SpinButtonMessages.DISABLE_SPIN_BUTTON, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.FADE_IN_CONSOLE ) );

            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

            this._actions.add( new Zen.MessageListenAction( Zen.Console.ConsoleMessage.FADE_IN_CONSOLE_COMPLETE ) );

            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actions.execute();
        }
    }
}