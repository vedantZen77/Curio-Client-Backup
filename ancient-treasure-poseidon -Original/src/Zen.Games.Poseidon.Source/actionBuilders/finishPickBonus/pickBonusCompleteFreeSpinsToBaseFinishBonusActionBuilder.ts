/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {

    /**
     * Handler for completion of the pick bonus when returning to free spins, then to base game.
     * This occurs when the pick bonus was triggered on the final spin of free spins.
     */
    export class PickBonusCompleteFreeSpinsToBaseFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {

        /**
         * Handler for completion of the pick bonus when returning to free spins, then to base game.
         */
        protected buildOnConditionsPass(): void {

            // Reset pot collection count and animation state to first tier
            this.put( new Zen.MessagePostAction( JackpotToken.Operations.DO_RESET_TOKEN_COUNT, undefined, true ) );

            // Restore the matrices to the proper state when returning free spins.
            this.put( new RestoreSymbolMatricesAction() );
            this.put( new Zen.SetDataAction( General.Data.CURRENT_MULTIPLIER, this._roundContext.spinResult.activeMultiplier ) );

            // Ensure everything is in the free spins visual state.
            this.put( new TransitionToFreeSpinsAction( undefined, 0, true, this._roundContext.spinResult.totalWinAmount, true ) );

            // Transition out of the pick bonus into the free spins level.
            this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.PICK_BONUS ) );
            this.put( new TransitionFromPickBonusAction() );
            this.put( new Zen.SetDataAction( General.Data.CURRENT_FEATURE, GameFeature.FREE_SPINS ) );

            // Set symbols to idle.
            this.put( new SetSymbolsToAnimationStateAction( GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );
            this.put( new SetSymbolsToAnimationStateAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.IDLE ) );

            // Perform the transition out of free spins to base.
            this.put( new TransitionToBaseAction( this._roundContext.spinResult.totalWinAmount ) );

            // End the game round.
            this.put( new Zen.MessagePostAction( Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP, this._roundContext.spinResult.totalWinAmount, true ) );

            // Add a delay before displaying the free games screen at the end of an offer.
            const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            if ( currentFreeGameOffer && ( currentFreeGameOffer.gamesRemaining <= 0 ) ) {
                this.put( new ApplyGameTimingAction( "freeGameOfferCompleteDelay" ) );
            }
        }
    }

    ActionBuilders.FINISH_BONUS[GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME] = PickBonusCompleteFreeSpinsToBaseFinishBonusActionBuilder;
}