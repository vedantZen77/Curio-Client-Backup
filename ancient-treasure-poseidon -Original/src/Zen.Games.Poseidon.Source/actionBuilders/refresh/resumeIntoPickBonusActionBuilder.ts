/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Handles resuming into pick bonus states.
     */
    export class ResumeIntoPickBonusActionBuilder extends Zen.BaseActionBuilder {

        /**
         * Handles resuming into pick bonus states.
         */
        protected buildOnConditionsPass(): void {
            const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE ) as string;

            // Tell casino adapter that the feature is starting
            if ( ( gameState === GameStates.BONUS_STARTED_FREE_SPINS ) || ( gameState === GameStates.BONUS_ACTIVE_FREE_SPINS ) ) {
                this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH, GameFeature.FREE_SPINS ) );
            }
            this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH, GameFeature.PICK_BONUS ) );

            // In case of free games being active
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS, undefined, true ) );
            this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );

            // Update the jackpot level.
            this.put( new Zen.MessagePostAction( Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL, undefined, true ) );

            // Update hotness based on initial returned data.
            this.put( new Zen.MessagePostAction( Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE ) );

            // Initiate the pick bonus manager (and immediately snap pick item states)
            this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.PICK_BONUS ) );
            this.put( new Zen.MessagePostAction( Transition.Operations.DO_REFRESH_TO_PICK_BONUS, true, true ) );
            this.put( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_START, true, true ) );

            // Initialize free games
            this.put( new Zen.Slots.FreeGamesRefreshAction() );

            // Send "Game Ready"
            this.put( new Zen.Slots.GameReadyAction( 0.1 ) );

            // Start music.
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER ) );

            // Update console state.
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE, undefined, true ) );
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.SHOW_FEATURE_CONSOLE, undefined, true ) );
            this.put( new Zen.MessagePostAction( Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS ) );

            // Allow picks to be selected
            this.put( new Zen.MessagePostAction( Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE, undefined, true ) );

            // Wait for the bonus to be completed
            this.put( new Zen.MessageListenAction( Zen.PickBonus.PickBonusMessage.ON_BONUS_COMPLETE ) );

            // Trigger the finish bonus task
            // NOTE: Intentionally positing non-priority here to allow this action builder to complete
            this.put( new Zen.MessagePostAction( Transition.Operations.DO_FINISH_PICK_BONUS_ROUND ) );
        }
    }

    // Register this builder for each game state it applies to
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_STARTED_BASE_GAME] = ResumeIntoPickBonusActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_STARTED_FREE_SPINS] = ResumeIntoPickBonusActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_ACTIVE] = ResumeIntoPickBonusActionBuilder;
    Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_ACTIVE_FREE_SPINS] = ResumeIntoPickBonusActionBuilder;
}
