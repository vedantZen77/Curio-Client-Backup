module Zen.Console {

    /**
     * When executed, evaluates the current game state and informs the spin button that it should change to a form 
     * befitting of current quick stop settings and animate to indicate that a spin is now in progress.
     * 
     * WARNING: This must happen the moment the spin is finatially validated, BEFORE the AutoPlayUpdateAction in the startRoundTask
     * 
     * Execute as soon as a spin is financially validated to have the button animate into disabled or quick stoppable form,
     * It will check the quick stop settings and transition to STATE_READY_TO_STOP, otherwise it goes to STATE_DISABLED
     * 
     * Can also be executed when allowing interupts, but often you will want a similar custom action for that with additional
     * evaluations.
     * 
     * Include StateName parameters to dictate special button styles to change to.  Some special styles may not not need this action if
     * they always disable on click.
     */
    export class SpinButtonNowSpinningAction extends Zen.BaseAction {

        private _readyToStopStateName: string = Zen.Console.SpinButtonStates.TRANSITION_SPIN_INTO_READY_TO_STOP_ANIMATION;
        private _disabledStateName: string = Zen.Console.SpinButtonStates.TRANSITION_SPIN_INTO_DISABLED_ANIMATION;
        private _allowQuickStopWithQuickSpin: boolean;
        private _forceDisabledState: boolean;

        /**
         * Constructs an instance of the action.
         * @param readyToStopStateName {@link Zen.Console.SpinButtonStates enum string} (Optional) Defaults to base game quick stoppable form, include custom 
         *  choice to use a special form
         * @param disabledStateName {@link Zen.Console.SpinButtonStates enum string} (Optional) Defaults to base game disable/wait to finish form, include 
         *  custom choice to use a special form
         * @param allowQuickStopWithQuickSpin (Optional) Whether to forcibly allow quick stopping even if quick spin is enabled. Default false.
         * @param forceDisabledState (Optional) Whether to forcibly change to the appropriate disabled state even if the normal requirements aren't met.
         */
        public constructor(
            readyToStopStateName?: string,
            disabledStateName?: string,
            allowQuickStopWithQuickSpin: boolean = false,
            forceDisabledState: boolean = false
        ) {
            super();
            if ( Zen.Utilities.exists( readyToStopStateName ) ) {
                this._readyToStopStateName = readyToStopStateName;
            }
            if ( Zen.Utilities.exists( disabledStateName ) ) {
                this._disabledStateName = disabledStateName;
            }

            this._allowQuickStopWithQuickSpin = allowQuickStopWithQuickSpin;
            this._forceDisabledState = forceDisabledState;
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const autoPlayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
            const autoPlaySpinsMade: number = Zen.DataManager.getValue<number>( Zen.Slots.AutoPlayData.SPINS_MADE );
            const quickStopAvailable: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_STOP_AVAILABLE );
            const doQuickSpin: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_QUICK_SPIN );

            // It is no longer possible to queue a new spin because one has already been made
            Zen.DataManager.setValue( Zen.Console.SpinData.CAN_START_SPIN, false );

            const canQuickStop: boolean = quickStopAvailable && ( !doQuickSpin || this._allowQuickStopWithQuickSpin );

            // This game can quick stop, so show that the game can now be quick stopped (even if it is already running fast to keep it consistent)
            if ( canQuickStop ) {

                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                    { newState: this._readyToStopStateName } );

                // This game game does not support quick stop
            } else {

                // Only change to wait to finish if not in autoplay
                if ( autoPlayActive === false || autoPlaySpinsMade === 0 || this._forceDisabledState ) {
                    Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                        { newState: this._disabledStateName } );
                }
            }
            this.complete();
        }
    }
}