/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Handles resuming into base game states.
     */
    export class ResumeIntoBaseActionBuilder extends Zen.BaseActionBuilder {

        /**
         * Handles resuming into base game states.
         */
        protected buildOnConditionsPass(): void {
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

            // Update the jackpot level.
            this.put( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Update hotness based on initial returned data.
            this.put( new Zen.MessagePostAction( Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE ) );

            // Updates music.
            // parcel.context is used in the music layer conditions to indicate that this music layer trigger is ignoring the free spins
            // game state, meaning we should swap back to base game music despite the game state still being for free spins complete.
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER, { context: { ignoreFreeSpinsState: true } }, true ) );

            // Ensure matrix symbols are sorted in the proper order.
            this.put( new Zen.CallbackAction( GameUtilities.sortSymbols ) );

            // Send "Game Ready"
            this.put( new Zen.Slots.GameReadyAction( 0.1 ) );

            // If we're refreshing after FS, show the summary
            if ( gameState === GameStates.FREE_SPINS_COMPLETE ) {
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.FREE_SPINS, true ) );

                this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );

                this.put( new UpdateMultiplierAction() );
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.FREE_SPINS ) );
                this.put( new Zen.MessagePostAction( Transition.Operations.DO_REFRESH_TO_FREE_SPINS, true, true ) );
                this.put( new TransitionToBaseAction( spinResult.totalWinAmount ) );

                // this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.FREE_SPINS, true ) );
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );

                // If we're refreshing after the bonus, show its summary.
            } else if ( gameState === GameStates.BONUS_COMPLETE_BASE_GAME ) {
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.PICK_BONUS, true ) );

                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.PICK_BONUS ) );
                this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );
                this.put( new TransitionFromPickBonusAction() );
                
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS, true ) );
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );

                // If we're refreshing after a bonus triggered at the end of free spins, show both summaries in sequence.
            } else if ( gameState === GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME ) {
                this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );

                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.PICK_BONUS, true ) );
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_STARTED, GameFeature.FREE_SPINS, true ) );

                // Set the active feature as the bonus, but ensure free spins elements will be visible.
                this.put( new UpdateMultiplierAction() );
                this.put( new Zen.MessagePostAction( Transition.Operations.DO_REFRESH_TO_FREE_SPINS, true, true ) );
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.PICK_BONUS ) );

                // Do the transition from the bonus, then set the feature to free spins.
                this.put( new TransitionFromPickBonusAction() );
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.FREE_SPINS ) );

                // Finally transition out to base fully. This action sets the feature to base game.
                this.put( new TransitionToBaseAction( spinResult.totalWinAmount ) );

            } else {
                this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );
                this.put( new HandleWelcomeSequenceAction() );
            }

            // SPIN BUTTON: Notify the spin button that the game is ready for input, this should happen last as the game readies for input
            // This unlocks and animates the spin button so it can be clicked
            this.put( new Zen.Console.SpinButtonReadyForInputAction() );

            // Initialize free games
            this.put( new Zen.Slots.FreeGamesRefreshAction() );

            // Show the base game console content
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE, undefined, true ) );

            // Enable the console
            let allowedConsoleStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            this.put( new Zen.Console.EnableConsoleControlsAction( allowedConsoleStates ) );

            // Make game playable
            this.put( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );
        }
    }

    // Register this builder once per base feature. These can be split out individually if need be to custom builders.
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BASE_GAME] = ResumeIntoBaseActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_BASE_GAME] = ResumeIntoBaseActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME] = ResumeIntoBaseActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_COMPLETE] = ResumeIntoBaseActionBuilder;

}