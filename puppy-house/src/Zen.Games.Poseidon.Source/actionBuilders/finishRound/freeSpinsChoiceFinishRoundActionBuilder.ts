/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />

module Game {
  /**
   * End of round handler for Free Spins Choice stage.
   * Handles the transition from Free Spins Choice to Free Spins after option selection.
   */
  export class FreeSpinsChoiceFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning from Free Spins Choice to Free Spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Get the selected option from FreeSpinsChoice data (if needed)
      // const freeSpinsChoice = ASFClient.getContainer<Zen.GameServiceAdapter.AnvilFreeSpinsChoice>(
      //   Zen.GameServiceAdapter.ASFCollection.FREE_SPINS_CHOICE
      // );

      // Don't hide the menu here - it will be hidden right before the transition starts
      // in TransitionToFreeSpinsAction to avoid a gap/glitch where the screen is empty

      // Clear the active flag to prevent further interactions
      this.put(
        new Zen.SetDataAction<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE,
          false
        )
      );

      // After option selection, transition to FREE_SPINS_STARTED
      // The service response will have currentStage: FreeSpinsChoice, nextStage: FreeSpins
      // which will trigger FREE_SPINS_STARTED state, which will then transition to actual FREE_SPINS
      
      // Replay the base->free spins transition and wait for completion
      this.put(
        new Zen.MessagePostAction(Game.Transition.Operations.DO_TRANSITION_TO_FREE_SPINS)
      );
      this.put(
        new Zen.MessageListenAction(
          Game.Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_COMPLETED
        )
      );

      // The game state will transition to FREE_SPINS_STARTED (from FreeSpinsChoice stage)
      // which will then handle the actual start of free spins
    }
  }

  // Register this builder for the FREE_SPINS_CHOICE game state
  ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS_CHOICE] =
    FreeSpinsChoiceFinishRoundActionBuilder;
}

