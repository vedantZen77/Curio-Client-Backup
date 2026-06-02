/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Ensures win presentation and its related states are all properly cleared upon execution.
     */
    export class InterruptWinPresentationAction extends Zen.BaseAction {

        /**
         * Ensures win presentation and its related states are all properly cleared upon execution.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Disable console controls.
            Zen.Message.postPriority( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS );

            // Check if base win presentation is active. This likely should never be the case, but leave this as a safeguard.
            const countupActive = Zen.DataManager.getValue( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE );
            if ( Zen.DataManager.getValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_ACTIVE ) || countupActive ) {
                Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT );
            }

            // If count up is active, interrupt it.
            if ( countupActive ) {
                Zen.Message.post( Zen.Slots.WinPresentationMessage.WIN_INTERRUPT, Zen.Slots.WinPresentationInterrupt.SPIN );
            }

            // Clear win presentation.
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR );

            // Clear interrupt state.
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, undefined );

            // Forcibly remove the win presentation scrim.
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_SCRIM_INACTIVE );

            this.complete();
        }
    }
}