/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * End of round handler for transitioning into max free spins.
   */
  export class MaxFreeSpinsStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning into max free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Stop any ongoing win presentation.
      this.put(new InterruptWinPresentationAction());

      // Reset multiplier to 1 at start of max free spins.
      this.put(new Zen.SetDataAction(General.Data.CURRENT_MULTIPLIER, 1));

      // Trigger transition into max free spins (using same transition as free spins).
      const freeSpinsAwarded =
        resolveFreeSpinsMetricFromSpinResult(
          this._roundContext.spinResult,
          "freeSpinsAwarded"
        ) ?? this._roundContext.spinResult.freeSpinsAwarded ?? 0;
      this.put(
        new TransitionToFreeSpinsAction(
          freeSpinsAwarded,
          0,
          false,
          this._roundContext.spinResult.totalWinAmount,
          false
        )
      );

      // Post message to differentiate MaxFreeSpins stage
      this.put(new Zen.MessagePostAction(General.Notifications.ON_MAX_FREE_SPINS_STARTED, undefined, true));

      // Update spin button to show it's ready for free spin.
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );
    }
  }

  ActionBuilders.FINISH_ROUND[GameStates.MAX_FREE_SPINS_STARTED] =
    MaxFreeSpinsStartedFinishRoundActionBuilder;
}

