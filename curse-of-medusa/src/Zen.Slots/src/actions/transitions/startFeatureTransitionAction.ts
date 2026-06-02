module Zen.Slots {

    /**
     * Prepares a transition sequence by fading out the console. Also waits
     * for any pending asset sets and daisy wheels until they are loaded.
     */
    export class StartFeatureTransitionAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _assetSets: string[];
        private _doConsoleFadeOut: boolean;
        private _doSpinDisable: boolean;
        private _waitForConsoleFade: boolean;

        /**
         * Creates a new instance of this action
         * @param assetSets the list of asset sets required for the feature
         */
        public constructor(
            assetSets?: string[],
            doConsoleFadeOut: boolean = true,
            doSpinDisable: boolean = true,
            waitForConsoleFade: boolean = true
        ) {
            super();

            this._assetSets = assetSets;
            this._doConsoleFadeOut = doConsoleFadeOut;
            this._doSpinDisable = doSpinDisable;
            this._waitForConsoleFade = waitForConsoleFade;

            this._actions = new Zen.ActionQueue( "StartFeatureTransition" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );

            this.debugParams = { assetSets, doConsoleFadeOut, doSpinDisable };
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

            // Prepare the console for the transition
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_CONSOLE_MENU, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS, undefined, true ) );
            this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS, undefined, true ) );

            // Disable spin button
            if ( this._doSpinDisable ) {
                this._actions.add( new Zen.Console.SpinButtonChangeStateAction( Zen.Console.SpinButtonStates.STATE_DISABLED ) );
            }

            // Fade out console
            if ( this._doConsoleFadeOut ) {
                this._actions.add( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.FADE_OUT_CONSOLE ) );

                if ( this._waitForConsoleFade ) {
                    this._actions.add( new Zen.MessageListenAction( Zen.Console.ConsoleMessage.FADE_OUT_CONSOLE_COMPLETE ) );
                }
            }

            // If the assets aren't loaded, show the daisy wheel and wait for them to arrive
            if ( this._assetSets !== undefined ) {
                this._actions.add( new Zen.DaisyWheelAction( this._assetSets ) );
            }

            // Have to callback to complete in order to detect when the internal queue ends
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actions.execute();
        }
    }
}