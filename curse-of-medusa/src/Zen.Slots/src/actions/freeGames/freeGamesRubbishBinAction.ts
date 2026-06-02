module Zen.Slots {

    /**
     * When executed, appropriately enables or disables the rubbish bins for free games.
     * This checks auto play at the time of execution and appropriately enables/disables the bin.
     */
    export class FreeGamesRubbishBinAction extends Zen.BaseAction {

        /**
         * Creates a new free games rubbish action.
         * @deprecated
         * This logic is now handled in `FreeGamesAction` and shouldn't be needed independently.  If
         * a case arises for a game in which the logic of this action is needed independently from
         * `FreeGamesAction` then consideration should be taken to handle that case through the free
         * games logic and still not require this action.
         */
        public constructor() {

            // This is required since BaseAction's constructor is protected.
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {
            let rubbishBinAllowed: boolean = Zen.DataManager.getValue<boolean>( FreeGamesDataKey.FREEGAMES_IS_RUBBISH_BIN_ALLOWED );
            Zen.Message.post( rubbishBinAllowed ? FreeGamesMessage.RUBBISH_SHOW : FreeGamesMessage.RUBBISH_HIDE );

            // Complete
            this.complete();
        }
    }
}