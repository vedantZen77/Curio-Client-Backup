/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * Post-win presentation handler for base game.
   */
  export class BaseGamePostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Handles any logic after win presentation in base game.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      const currentFreeGameOffer =
        Zen.Slots.FreeGamesUtilities.getCurrentOffer();

      if (currentFreeGameOffer && currentFreeGameOffer.gamesRemaining <= 0) {
        if (
          this._roundContext.hasWins &&
          Zen.DataManager.getValue(
            Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE
          )
        ) {
          this.put(
            new Zen.MessageListenAction(
              Zen.Slots.WinPresentationMessage.COUNT_UP_DONE
            )
          );
        }

        this.put(new ApplyGameTimingAction("freeGameOfferCompleteDelay"));
      }
    }
  }

  ActionBuilders.POST_WIN_PRESENTATION[GameStates.BASE_GAME] =
    BaseGamePostWinPresentationActionBuilder;
}
