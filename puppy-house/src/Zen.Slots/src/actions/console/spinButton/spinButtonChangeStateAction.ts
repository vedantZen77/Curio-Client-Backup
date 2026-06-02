module Zen.Console {

    /**
     * When executed, the spin button is asked to changed state to the provided state.
     * 
     * The same thing can be done with a custom message and the MessagePostAction, but this is simple to use for basic state changes
     */
    export class SpinButtonChangeStateAction extends Zen.BaseAction {

        private _stateToChangeToName: string;

        /**
         * Constructs an instance of the action.
         * @stateToChangeToName {Zen.Console.SpinButtonStates enum string} - The state to change the spin button to.
         */
        public constructor( stateToChangeToName: string ) {
            super();
            this._stateToChangeToName = stateToChangeToName;

            /* DEBUG_START */
            this.debugParams = stateToChangeToName;
            /* DEBUG_END */
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                { newState: this._stateToChangeToName } );
            this.complete();
        }
    }
}