/// <reference path="../../enums/gameStates.ts" />

module Game {
    /**
     * Handles resuming into free spins states.
     */
    export class ResumeIntoFreeSpinsActionBuilder extends Zen.BaseActionBuilder {
        /**
         * Handles resuming into free spins states.
         */
        protected buildOnConditionsPass(): void {

            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            const gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as string;

            // Update the jackpot level.
            this.put( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Update hotness based on initial returned data.
            this.put( new Zen.MessagePostAction( Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE ) );

            this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH, GameFeature.FREE_SPINS ) );
            if ( gameState === GameStates.BONUS_COMPLETE_FREE_SPINS ) {
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH, GameFeature.PICK_BONUS ) );
            }

            // Go to the free spins level
            this.put( new TransitionToFreeSpinsAction(
                spinResult.freeSpinsAwarded,
                0,
                true,
                spinResult.totalWinAmount,
                ( gameState === GameStates.BONUS_COMPLETE_FREE_SPINS )
            ) );

            // Ensure matrix symbols are sorted in the proper order.
            // Probably not needed as scatters aren't ever visible on the main reels in free spins (only there on the triggering)
            // spin and we hide the matrix in that case), but better safe than sorry.
            this.put( new Zen.CallbackAction( GameUtilities.sortSymbols ) );

            // Start music.
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER ) );

            // Send "Game Ready"
            this.put( new Zen.Slots.GameReadyAction( 0.1 ) );

            // If we're refreshing after the bonus, show its summary.
            if ( gameState === GameStates.BONUS_COMPLETE_FREE_SPINS ) {
                this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );
                this.put( new TransitionFromPickBonusAction() );
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );
            }

            // SPIN BUTTON: Notify the spin button that the game is ready for input, this should happen last as the game readies for input
            // This unlocks and animates the spin button so it can be clicked
            this.put( new Zen.Console.SpinButtonReadyForInputAction( Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN ) );

            // Initialize free games
            this.put( new Zen.Slots.FreeGamesRefreshAction() );

            // Show the base game console content
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE, undefined, true ) );

            // Show the win cycle and any potential merged mega symbols
            // this.put( new WinPresentationAction( gameState, spinResult, true, true ) );

            // Enable the console
            let allowedConsoleStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            this.put( new Zen.Console.EnableConsoleControlsAction( allowedConsoleStates ) );

            // Make game playable
            this.put( new Zen.SetDataAction<boolean>( Zen.Slots.GameData.GAME_PLAYABLE, true ) );
        }
    }

    // Register this builder once per game state. These can be split out individually if need be to custom builders.
    Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_STARTED] = ResumeIntoFreeSpinsActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS] = ResumeIntoFreeSpinsActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_FREE_SPINS] = ResumeIntoFreeSpinsActionBuilder;
}