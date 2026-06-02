module Game {

    /**
     * Forcibly syncs the free spins multiplier meter.
     */
    export class UpdateMultiplierAction extends Zen.BaseAction {

        /**
         * Executes the behavior of this action. This action completes immediately.
         */
        public execute(): void {
            const currentMultiplier = Zen.DataManager.getValue<number>( General.Data.CURRENT_MULTIPLIER );
            Zen.Message.postPriority( Multiplier.Operations.DO_SET_MULTIPLIER_TEXT, { text: `x${currentMultiplier}` } );
            this.complete();
        }
    }
}