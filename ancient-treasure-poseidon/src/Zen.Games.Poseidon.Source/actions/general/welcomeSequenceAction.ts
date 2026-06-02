module Game {

    /**
     * Handles initiating the welcome sequence at game refresh (if conditions are met)
     */
    export class HandleWelcomeSequenceAction extends Zen.BaseAction {

        /**
         * Executes the action.  This action completes immediately.
         */
        public execute(): void {

            const gameState = Zen.DataManager.getValue<GameStates>( Zen.Slots.GameServiceData.GAME_STATE );
            const freeGamesDialogDisplayed = Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED );

            // Check to show the "welcome" sequence.  But only if restoring into base game, and there are no free games dialogs.
            if ( gameState === GameStates.BASE_GAME && !freeGamesDialogDisplayed ) {

                // Initiate the welcome sequence
                Zen.Message.postPriority( Game.WelcomeSequence.Operations.DO_INITIATE_WELCOME_SEQUENCE );
            }

            this.complete();
        }
    }
}