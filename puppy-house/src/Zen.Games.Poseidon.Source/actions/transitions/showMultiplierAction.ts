module Game {

    /**
     * Action that controls the multiplier popup sequence
     * Similar to retrigger, but for displaying win multipliers
     */
    export class ShowMultiplierAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;
        private _multiplier: number;
        private _isTurboSpin: boolean;

        /**
         * Creates a new instance of this action
         * @param multiplier The multiplier value to display
         * @param isTurboSpin Whether turbo spin mode is active (for fast animations)
         */
        public constructor( multiplier: number, isTurboSpin: boolean = false ) {
            super();

            // console.log( "[MULTIPLIER DEBUG] ShowMultiplierAction constructor called with multiplier:", multiplier );

            this._multiplier = multiplier;
            this._isTurboSpin = isTurboSpin;
            this._actions = new Zen.ActionQueue( "ShowMultiplier" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Cleans up references held by this action.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /**
         * Sets up this action with a completion callback.
         */
        public setup( onCompleteCallback: ( action: Zen.IAction ) => void ): void {
            // console.log( "[MULTIPLIER DEBUG] ShowMultiplierAction.setup() called" );
            super.setup( onCompleteCallback );
        }

        /**
         * Executes this action.
         *
         * Note: This action is intentionally non-blocking. It fires the multiplier
         * popup messages and then completes immediately, allowing the multiplier
         * UI timelines to run without stalling the main action queue.
         */
        public execute(): void {
            // console.log( "[MULTIPLIER DEBUG] ========== ShowMultiplierAction.execute() ==========" );
            // console.log( "[MULTIPLIER DEBUG] Multiplier value:", this._multiplier );
            // console.log( "[MULTIPLIER DEBUG] Text to display: x" + this._multiplier );
            // console.log( "[MULTIPLIER DEBUG] Turbo spin:", this._isTurboSpin );

            this._actions.clear();

            // Set the multiplier text (e.g. "x2", "x15").
            this._actions.add(
                new Zen.MessagePostAction(
                    Transition.Operations.DO_SET_MULTIPLIER_TEXT,
                    {
                        text: `x${this._multiplier}`,
                        isTurboSpin: this._isTurboSpin,
                        multiplierValue: this._multiplier,
                    }
                )
            );
            // console.log(
                // "[MULTIPLIER DEBUG] Posted DO_SET_MULTIPLIER_TEXT message with text: x" +
                    // this._multiplier
            // );

            // Fire the popup animation. The associated behaviors/timelines handle
            // showing, animating, and hiding the multiplier without blocking here.
            // Pass turbo spin flag so behaviors can adjust timing accordingly
            this._actions.add(
                new Zen.MessagePostAction(
                    Transition.Operations.DO_SHOW_MULTIPLIER,
                    { isTurboSpin: this._isTurboSpin }
                )
            );
            // console.log("[MULTIPLIER DEBUG] Posted DO_SHOW_MULTIPLIER message");

            // Complete immediately after firing messages so the game flow never stalls.
            this._actions.add(new Zen.CallbackAction(this.complete.bind(this)));

            // console.log("[MULTIPLIER DEBUG] Executing action queue (non-blocking)...");
            this._actions.execute();
            // console.log("[MULTIPLIER DEBUG] ======================================================");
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

