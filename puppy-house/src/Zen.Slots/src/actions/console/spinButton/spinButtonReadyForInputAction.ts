module Zen.Console {

    /**
     * Should be fired when a round, spin or transiton back to a point where the spin button can be actvated to make a new bet. 
     * When executed, it evaluates the current game state and then notifies the spin button that it should change to new state if auto play isn't active. 
     * The spin button will then animate and unlock.
     * 
     * Execute as soon as it is okay for the user to place a new bet, it will not unlock the spin button if autoplay is active.  
     * If you need to prevent it unlocking in specific game states, you will need to make that evaluation first from wherever you call this action or make
     * a custom action.
     * 
     * Include readyToSpinStateName parameter to dictate s special button style to change to, such as Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
     */
    export class SpinButtonReadyForInputAction extends Zen.BaseAction {

        private _readyToSpinStateName: string = Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN;

        /**
         * Constructs an instance of the action.
         * @readyToSpinStateName {string} - The Ready To Spin State to enter.  Defaults to base game.
         */

        public constructor( readyToSpinStateName?: string ) {
            super();
            if ( Utilities.exists( readyToSpinStateName ) ) {
                this._readyToSpinStateName = readyToSpinStateName;
            }
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const autoPlayActive: boolean = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );

            // SPIN BUTTON: Only become active again if not in autoplay 
            if ( autoPlayActive === false ) {
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE, { newState: this._readyToSpinStateName } );

                // It is now possible to request a new spin
                Zen.DataManager.setValue( Zen.Console.SpinData.CAN_START_SPIN, true );

                // This must be sent in order to actually re-enable the game object itself, as DISABLE_SPIN_BUTTON
                // was more than likely sent before this.
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.ENABLE_SPIN_BUTTON );
            }

            this.complete();
        }
    }
}