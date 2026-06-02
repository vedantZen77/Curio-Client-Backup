module Zen.Slots {

    /**
     * Sends the SPIN_STOP message, adjusting the spin information as needed depending on
     * whether quick spin is turned on or not
     */
    export class SendSpinStopAction extends Zen.BaseAction {

        /**
         * Constructs an instance of a SendSpinStopAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            const spinInformation = Zen.DataManager.getValue<Zen.Slots.SpinInformation>( GameData.SPIN_INFO );
            if ( spinInformation !== undefined ) {
                spinInformation.isStopPressed = Zen.DataManager.getValue<boolean>( Zen.Slots.SymbolsData.QUICK_STOP_REQUESTED );
            }

            Zen.Message.postPriority( Zen.Slots.ReelMessage.SPIN_STOP, spinInformation );

            Zen.DataManager.setValue<Zen.Slots.SpinInformation>( GameData.SPIN_INFO, undefined );

            this.complete();
        }
    }
}