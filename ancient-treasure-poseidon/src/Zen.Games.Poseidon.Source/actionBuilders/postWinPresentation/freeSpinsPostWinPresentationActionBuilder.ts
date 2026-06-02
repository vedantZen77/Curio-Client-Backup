/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="../finishRound/baseFinishRoundActionBuilder.ts" />

module Game {
  export class FreeSpinsPostWinPresentationActionBuilder extends BaseFinishRoundActionBuilder {
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();
      this.applyFreeSpinDelay();
    }

    private applyFreeSpinDelay(): void {
      this.put(
        new ApplyGameTimingAction(
          this._roundContext.getSpinHoldTimeKey(GameStates.FREE_SPINS)
        )
      );
    }
  }

  ActionBuilders.POST_WIN_PRESENTATION[GameStates.FREE_SPINS] =
    FreeSpinsPostWinPresentationActionBuilder;
}
