/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * End of round handler for the bonus game.
   */
  export class PickBonusStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes transition logic into the pick bonus round.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Stop autoplay if it’s running.
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.AutoPlayMessage.STOP,
          undefined,
          true
        )
      );

      // Begin transition into the pick bonus round.
      this.put(new TransitionToPickBonusAction());

      // Activate pick bonus interaction.
      this.put(
        new Zen.MessagePostAction(
          Zen.PickBonus.PickBonusMessage.BONUS_ACTIVATE,
          undefined,
          true
        )
      );

      // Listen for completion of the bonus.
      this.put(
        new Zen.MessageListenAction(
          Zen.PickBonus.PickBonusMessage.ON_BONUS_COMPLETE
        )
      );

      // Trigger end-of-bonus flow once bonus completes.
      // (Non-priority message so this builder completes before it's processed.)
      this.put(
        new Zen.MessagePostAction(
          Transition.Operations.DO_FINISH_PICK_BONUS_ROUND
        )
      );
    }
  }

  // Register this builder for both bonus entry states.
  ActionBuilders.FINISH_ROUND[GameStates.BONUS_STARTED_BASE_GAME] =
    PickBonusStartedFinishRoundActionBuilder;
  ActionBuilders.FINISH_ROUND[GameStates.BONUS_STARTED_FREE_SPINS] =
    PickBonusStartedFinishRoundActionBuilder;
}
