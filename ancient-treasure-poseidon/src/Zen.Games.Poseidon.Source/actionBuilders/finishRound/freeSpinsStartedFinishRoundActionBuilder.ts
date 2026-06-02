/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * End of round handler for transitioning into free spins.
   */
  export class FreeSpinsStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning into free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Stop any ongoing win presentation.
      this.put(new InterruptWinPresentationAction());

      // Reset multiplier to 1 at start of free spins.
      this.put(new Zen.SetDataAction(General.Data.CURRENT_MULTIPLIER, 1));

      // Trigger transition into free spins.
      this.put(
        new TransitionToFreeSpinsAction(
          this._roundContext.spinResult.freeSpinsAwarded,
          0,
          false,
          this._roundContext.spinResult.totalWinAmount,
          false
        )
      );

      // Update spin button to show it's ready for free spin.
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );
    }
  }

  ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS_STARTED] =
    FreeSpinsStartedFinishRoundActionBuilder;
}
