/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {

    /**
     * Post-win presentation handler for the end of free spins.
     */
    export class FreeSpinsCompletePostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {

        /**
         * Post-win presentation handler for the end of free spins.
         */
        protected buildOnConditionsPass(): void {
            super.buildOnConditionsPass();

            if ( this._roundContext.hasWins ) {
                if ( Zen.DataManager.getValue( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE ) ) {
                    this.put( new Zen.MessageListenAction( Zen.Slots.WinPresentationMessage.COUNT_UP_DONE ) );
                }
            }

            // Apply the standard post-spin delay.
            this.put( new ApplyGameTimingAction( this._roundContext.getSpinHoldTimeKey( GameStates.FREE_SPINS ) ) );

            // Forcibly clear win presentation after the spin delay.
            this.put( new Zen.MessagePostAction( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR, undefined, true ) );

            // Set symbols to static.
            this.put( new SetSymbolsToAnimationStateAction( GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );
            this.put( new SetSymbolsToAnimationStateAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );

            // Perform the actual transition.
            this.put( new TransitionToBaseAction( this._roundContext.spinResult.totalWinAmount ) );

            // End the game round
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP, this._roundContext.spinResult.totalWinAmount, true ) );

            // Add a delay before displaying the free games screen at the end of an offer.
            const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            if ( currentFreeGameOffer && ( currentFreeGameOffer.gamesRemaining <= 0 ) ) {
                this.put( new ApplyGameTimingAction( "freeGameOfferCompleteDelay" ) );
            }
        }
    }

    ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS_COMPLETE] = FreeSpinsCompletePostWinPresentationActionBuilder;
}