/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * Handles the end-of-round logic specifically for max free spins.
   */
  export class MaxFreeSpinsFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes end-of-round actions for max free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Hide the spin button during max free spins — user should not manually trigger spins.
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_HIDDEN
        )
      );
      this.put(new SetFreeSpinsSpinCountMeterAction(true));

      // Automatically proceed to the next free spin (autoplay for free spins).
      this.put(new Zen.Slots.FreeSpinAutoPlayAction(undefined, undefined));
    }
  }

  // Register the action builder for the MAX_FREE_SPINS game state.
  ActionBuilders.FINISH_ROUND[GameStates.MAX_FREE_SPINS] =
    MaxFreeSpinsFinishRoundActionBuilder;
}

