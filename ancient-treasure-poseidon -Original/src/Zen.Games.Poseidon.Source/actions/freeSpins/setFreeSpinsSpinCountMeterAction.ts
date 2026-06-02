module Game {

    /**
     * Sets the value in the free spins spin count meter representing how many free spins have been performed.
     */
    export class SetFreeSpinsSpinCountMeterAction extends Zen.BaseAction {

        private _onSpin: boolean = false;

        /**
         * Creates a new SetFreeSpinsSpinCountMeterAction instance.
         * @param onSpin Whether to decrement the remaining count on initiating a spin.
         */
        public constructor( onSpin?: boolean ) {
            super();

            this._onSpin = ( onSpin === true );
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            const fsAwarded = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_AWARDED, "FreeSpins" );
            let fsRemaining = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_REMAINING, "FreeSpins" );
            let fsText: string;
            if ( isNaN( fsRemaining ) || isNaN( fsAwarded ) ) {
                fsText = "";
            } else {
                if ( this._onSpin && ( fsRemaining > 0 ) ) {
                    fsRemaining--;
                }
                fsText = String( fsAwarded - fsRemaining ) + " / " + String( fsAwarded );
            }

            Zen.Message.postPriority( FreeSpin.Operations.DO_SET_SPIN_COUNT_METER, { text: fsText } );

            this.complete();
        }
    }
}