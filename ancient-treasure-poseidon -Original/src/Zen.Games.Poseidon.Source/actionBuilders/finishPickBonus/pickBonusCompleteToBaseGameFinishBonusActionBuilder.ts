/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {

    /**
     * Handler for completion of the pick bonus when returning to base game.
     */
    export class PickBonusCompleteToBaseGameFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {

        /**
         * Handler for completion of the pick bonus when returning to base game.
         */
        protected buildOnConditionsPass(): void {

            // Reset pot collection count and animation state to first tier
            this.put( new Zen.MessagePostAction( JackpotToken.Operations.DO_RESET_TOKEN_COUNT, undefined, true ) );

            // Delay for the configured time then perform the transition.
            this.put( new TransitionFromPickBonusAction() );
            this.put( new Zen.MessagePostAction( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, GameFeature.PICK_BONUS ) );
            this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.BASE_GAME ) );

            /**
             * Add a delay before displaying any free games dialogs. We determine a dialog will be shown at this point if:
             *  1) IS_REFRESH is true (no packet comms since refresh) and there's an active offer, meaning a dialog will show.
             *  2) There's an active offer with no games remaining, meaning the complete dialog will show.
             *  3) There's no current offer but there's another one available, meaning the new offer dialog will show.
             */
            const isRefresh = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_REFRESH );
            const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            const nextFreeGameOffer = Zen.Slots.FreeGamesUtilities.getNextOffer();
            const playLaterSelected = Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_PLAY_LATER_SELECTED );

            if (
                ( isRefresh && currentFreeGameOffer !== undefined ) ||
                ( currentFreeGameOffer && ( currentFreeGameOffer.gamesRemaining <= 0 ) ) ||
                ( ( currentFreeGameOffer === undefined ) && ( nextFreeGameOffer !== undefined ) && !playLaterSelected )
            ) {
                this.put( new ApplyGameTimingAction( "freeGameOfferCompleteDelay" ) );
            }

            // Actions taken from the unused CompleteTransitionFromFeatureAction
            // Sequenced after the potential summary win presentation
            this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( false ) );
            this.put( new Zen.Slots.FreeGamesAction() );

            // End the game round
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP, this._roundContext.spinResult.totalWinAmount, true ) );

            // Ensure the console is in the proper state
            this.put( new UpdateConsoleStateAction() );

            // Enable spin button
            this.put( new Zen.Console.SpinButtonReadyForInputAction() );

            // Enable console
            let allowedStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            this.put( new Zen.Console.EnableConsoleControlsAction( allowedStates ) );
        }
    }

    ActionBuilders.FINISH_BONUS[GameStates.BONUS_COMPLETE_BASE_GAME] = PickBonusCompleteToBaseGameFinishBonusActionBuilder;
}