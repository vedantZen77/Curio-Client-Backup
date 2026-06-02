/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * Post-win presentation handler for spins which trigger a feature.
   */
  export class FeatureTriggerPostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Logic for handling post-win presentation when a feature is triggered.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      const isFreeSpinsBonus =
        this._roundContext.gameState === GameStates.BONUS_STARTED_FREE_SPINS;
      const targetState = isFreeSpinsBonus
        ? GameStates.FREE_SPINS
        : GameStates.BASE_GAME;

      this.put(
        new ApplyGameTimingAction(
          this._roundContext.getSpinHoldTimeKey(targetState)
        )
      );
    }
  }

  ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS_STARTED] =
    FeatureTriggerPostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS_CHOICE_STARTED] =
    FeatureTriggerPostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.BONUS_STARTED_BASE_GAME] =
    FeatureTriggerPostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.BONUS_STARTED_FREE_SPINS] =
    FeatureTriggerPostWinPresentationActionBuilder;
}
