/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {
  /**
   * Handles the end of a pick bonus when it occurred on the final spin of free spins,
   * requiring return to free spins and then transition back to base game.
   */
  export class PickBonusCompleteFreeSpinsToBaseFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {
    protected buildOnConditionsPass(): void {
      this.resetJackpotState();
      this.restoreFreeSpinsState();
      this.transitionOutOfPickBonus();
      this.transitionOutOfFreeSpins();
      this.checkAndApplyFreeGameOfferDelay();
    }

    /**
     * Resets the pot token count and associated animations to the first tier.
     */
    private resetJackpotState(): void {
      this.put(
        new Zen.MessagePostAction(
          JackpotToken.Operations.DO_RESET_TOKEN_COUNT,
          undefined,
          true
        )
      );
    }

    /**
     * Restores visual and game state back to the free spins configuration.
     */
    private restoreFreeSpinsState(): void {
      this.put(new RestoreSymbolMatricesAction());
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_MULTIPLIER,
          this._roundContext.spinResult.activeMultiplier
        )
      );
      this.put(
        new TransitionToFreeSpinsAction(
          undefined,
          0,
          true,
          this._roundContext.spinResult.totalWinAmount,
          true
        )
      );
    }

    /**
     * Transitions out of the pick bonus and back into the free spins level.
     */
    private transitionOutOfPickBonus(): void {
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.PICK_BONUS
        )
      );
      this.put(new TransitionFromPickBonusAction());
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_FEATURE,
          GameFeature.FREE_SPINS
        )
      );
      this.put(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );
      this.put(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );
    }

    /**
     * Performs the transition from free spins back to the base game and ends the round.
     */
    private transitionOutOfFreeSpins(): void {
      this.put(
        new TransitionToBaseAction(this._roundContext.spinResult.totalWinAmount)
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP,
          this._roundContext.spinResult.totalWinAmount,
          true
        )
      );
    }

    /**
     * Adds a delay if no more free games are remaining in the current offer.
     */
    private checkAndApplyFreeGameOfferDelay(): void {
      const currentFreeGameOffer =
        Zen.Slots.FreeGamesUtilities.getCurrentOffer();
      if (currentFreeGameOffer && currentFreeGameOffer.gamesRemaining <= 0) {
        this.put(new ApplyGameTimingAction("freeGameOfferCompleteDelay"));
      }
    }
  }

  ActionBuilders.FINISH_BONUS[
    GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME
  ] = PickBonusCompleteFreeSpinsToBaseFinishBonusActionBuilder;
}
