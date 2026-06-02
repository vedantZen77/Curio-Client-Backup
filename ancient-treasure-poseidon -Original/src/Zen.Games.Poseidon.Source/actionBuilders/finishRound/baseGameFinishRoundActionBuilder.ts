/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * End of round handler for base game.
     */
    export class BaseGameFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * End of round handler for base game.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            // Don't do free game stuff when finishing a free spins complete round because the Zen.Slots.CompleteTransitionFromFeatureAction
            // which the TransitionToBaseAction uses will handle that.
            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            if ( gameState !== GameStates.FREE_SPINS_COMPLETE ) {

                // Free games check and rubbish bin visibility handling
                this.put( new Zen.Slots.FreeGamesAction() );
            }

            // Clear win presentation after a free games offer ends.
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            if ( currentOffer !== undefined && currentOffer.gamesRemaining === 0 ) {
                this.put( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR, undefined, true ) );
            }

            // Add a hold time between spins if autoplay is active.
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE ) ) {
                this.put( new ApplyGameTimingAction( this._roundContext.getSpinHoldTimeKey( GameStates.BASE_GAME ) ) );
            }

            // Enable spin button
            this.put( new Zen.Console.SpinButtonReadyForInputAction() );

            // Enable console
            let allowedStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            this.put( new Zen.Console.EnableConsoleControlsAction( allowedStates ) );

            // Handle auto-play.
            this.put( new Zen.Slots.AutoPlayAction( undefined, undefined ) );
        }
    }

    ActionBuilders.FINISH_ROUND[GameStates.BASE_GAME] = BaseGameFinishRoundActionBuilder;
    ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS_COMPLETE] = BaseGameFinishRoundActionBuilder;
}