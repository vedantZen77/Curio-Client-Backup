module Zen.Slots {

    /**
     * When executed, updates the console to its correct state based on the state and mode of the game.
     */
    export class FreeGamesAction extends Zen.BaseAction {

        /**
         * Constructs an instance of a FreeGamesAction.
         */
        public constructor() {
            super();
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            // Show/hide the rubbish bins for free games depending on feature. In most cases, the bins should
            // only show for base game and be hidden otherwise. Also do not show if autoplay is active.
            let rubbishBinAllowed: boolean = Zen.DataManager.getValue<boolean>( FreeGamesDataKey.FREEGAMES_IS_RUBBISH_BIN_ALLOWED );
            Zen.Message.postPriority( rubbishBinAllowed ? FreeGamesMessage.RUBBISH_SHOW : FreeGamesMessage.RUBBISH_HIDE );

            let playLaterButtonAllowed: boolean = Zen.DataManager.getValue<boolean>( FreeGamesDataKey.FREEGAMES_IS_PLAY_LATER_BUTTON_ALLOWED );
            Zen.Message.postPriority( playLaterButtonAllowed ? FreeGamesMessage.PLAY_LATER_BUTTON_SHOW : FreeGamesMessage.PLAY_LATER_BUTTON_HIDE );

            // If not currently in a feature which allows this action, complete immediately and return.
            let currentFeatureAllowed: boolean = Zen.DataManager.getValue<boolean>( FreeGamesDataKey.FREEGAMES_CURRENT_FEATURE_ALLOWED );
            if ( !currentFeatureAllowed ) {
                this.complete();
                return;
            }

            // Call for an immediate free games update.
            Zen.Message.postPriority( FreeGamesMessage.UPDATE_STATE );

            // Complete
            this.complete();
        }
    }
}