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
  // Same post-win delay for super/max free spins so the win value stays visible (like normal free spins).
  // Without this, GAME_START_ROUND fires immediately and the win value disappears almost instantly.
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.SUPER_FREE_SPINS] =
    FreeSpinsPostWinPresentationActionBuilder;
  ActionBuilders.POST_WIN_PRESENTATION[GameStates.MAX_FREE_SPINS] =
    FreeSpinsPostWinPresentationActionBuilder;
}
