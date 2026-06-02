module Game {

    /**
     * If there is eligible anticipation, send the specified message to trigger a land timing update.
     */
    export class UpdateAnticipationLandTimingsAction extends Zen.BaseAction {

        private _timingUpdateMessageCode: string = Anticipation.Operations.DO_UPDATE_TIMINGS;

        /**
         * Builds a UpdateAnticipationLandTimingsAction
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action. This action is completed immediately.
         */
        public execute(): void {
            let result = Zen.DataManager.getValue( Zen.Slots.GameData.ANTICIPATION_RESULT );
            if ( Zen.Utilities.exists( result ) ) {
                Zen.Message.postPriority( this._timingUpdateMessageCode );
            }
            this.complete();
        }
    }
}