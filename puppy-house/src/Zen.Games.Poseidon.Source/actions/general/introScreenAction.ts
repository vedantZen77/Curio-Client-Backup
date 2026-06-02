module Game {

    /**
     * Handles initiating the intro screen at game refresh (if conditions are met)
     */
    export class HandleIntroScreenAction extends Zen.BaseAction {

        /**
         * Executes the action.  This action completes immediately.
         */
        public execute(): void {

            const gameState = Zen.DataManager.getValue<GameStates>( Zen.Slots.GameServiceData.GAME_STATE );
            const freeGamesDialogDisplayed = Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED );

            // Pre-check: if user opted to skip intro previously, go straight to welcome sequence
            const introSkippedValue = Zen.LocalStorageManager.getItem( "introSkipped" );
            const introSkipped = introSkippedValue === "true";
            // console.log( "[IntroScreen] localStorage introSkipped:", introSkippedValue, "| skipping:", introSkipped );
            
            if ( introSkipped ) {
                // console.log( "[IntroScreen] Skipping intro, going to welcome sequence" );
                // Explicitly set INTRO_SCREEN_ACTIVE to false so keyboard bindings don't consume Enter key
                Zen.DataManager.setValue( Game.General.Data.INTRO_SCREEN_ACTIVE, false );
                // Ensure SPACE_TO_SPIN is enabled when intro is skipped (if available)
                // This ensures spacebar functionality works immediately when intro is skipped
                // Only enable if it's available and currently disabled (to respect user preference if already enabled)
                const spaceToSpinAvailable = Zen.DataManager.getValue<boolean>( Zen.Console.ConsoleOptions.SPACE_TO_SPIN_AVAILABLE );
                if ( spaceToSpinAvailable ) {
                    const currentSpaceToSpin = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                    // If it's currently false, enable it (it might have been disabled by the behavior initialization)
                    // If it's already true, leave it as is (respecting user preference)
                    if ( !currentSpaceToSpin ) {
                        Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN, true );
                        Zen.Message.post( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_ENABLED );
                    }
                }
                Zen.Message.postPriority( Game.WelcomeSequence.Operations.DO_INITIATE_WELCOME_SEQUENCE );
                this.complete();
                return;
            }

            // Check to show the intro screen.  But only if restoring into base game, and there are no free games dialogs.
            if ( gameState === GameStates.BASE_GAME && !freeGamesDialogDisplayed ) {

                // Hide console immediately before showing intro
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE );

                // Initiate the intro screen sequence
                Zen.Message.postPriority( Game.IntroScreen.Operations.DO_INITIATE_INTRO_SCREEN );
            }

            this.complete();
        }
    }
}
