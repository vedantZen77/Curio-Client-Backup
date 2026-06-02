/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * Post-win presentation handler for the end of free spins.
   */
  export class FreeSpinsCompletePostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Post-win presentation logic at the end of free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      this.handleWinCountUp();
      this.applyPostSpinDelay();
      this.clearWinPresentation();
      this.setIdleSymbolAnimations();
      this.transitionToBaseGame();
      this.sendGameplayStopMessage();
      this.handleFreeGameOfferCompletion();
    }

    /**
     * Wait for count-up to complete if wins exist and counting is active.
     */
    private handleWinCountUp(): void {
      if (
        this._roundContext.hasWins &&
        Zen.DataManager.getValue(Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE)
      ) {
        this.put(
          new Zen.MessageListenAction(
            Zen.Slots.WinPresentationMessage.COUNT_UP_DONE
          )
        );
      }
    }

    /**
     * Adds standard delay after the free spin ends.
     */
    private applyPostSpinDelay(): void {
      this.put(
        new ApplyGameTimingAction(
          this._roundContext.getSpinHoldTimeKey(GameStates.FREE_SPINS)
        )
      );
    }

    /**
     * Clear the win presentation forcibly.
     */
    private clearWinPresentation(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR,
          undefined,
          true
        )
      );
    }

    /**
     * Set all symbols to idle animation state (static).
     */
    private setIdleSymbolAnimations(): void {
      this.put(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );
    }

    /**
     * Transition the game back to the base game after free spins.
     */
    private transitionToBaseGame(): void {
      this.put(
        new TransitionToBaseAction(this._roundContext.spinResult.totalWinAmount)
      );
    }

    /**
     * End the current game round and notify backend with win amount.
     */
    private sendGameplayStopMessage(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.SEND_GAMEPLAY_STOP,
          this._roundContext.spinResult.totalWinAmount,
          true
        )
      );
    }

    /**
     * Apply a special delay if this was the last spin in a free game offer.
     */
    private handleFreeGameOfferCompletion(): void {
      const offer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
      if (offer && offer.gamesRemaining <= 0) {
        this.put(new ApplyGameTimingAction("freeGameOfferCompleteDelay"));
      }
    }
  }

  ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS_COMPLETE] =
    FreeSpinsCompletePostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.SUPER_FREE_SPINS_COMPLETE] =
    FreeSpinsCompletePostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.MAX_FREE_SPINS_COMPLETE] =
    FreeSpinsCompletePostWinPresentationActionBuilder;
}
