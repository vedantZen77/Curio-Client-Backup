module Game {
  /**
   * Increments the free spins multiplier. Should be run once during each cascade.
   */
  export class IncrementMultiplierActionBuilder extends Zen.BaseActionBuilder {
    /**
     * Builds the action sequence when conditions pass.
     * Only increments multiplier if not in base game or start states.
     */
    protected buildOnConditionsPass(): void {
      // Skip multiplier increment if in base game or initial bonus spin states
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      if (
        gameState === GameStates.BASE_GAME ||
        gameState === GameStates.BONUS_STARTED_BASE_GAME ||
        gameState === GameStates.FREE_SPINS_STARTED || // Only when coming from BaseGame
        gameState === GameStates.FREE_SPINS_CHOICE_STARTED ||
        gameState === GameStates.FREE_SPINS_CHOICE
      ) {
        return;
      }

      // Increment the current multiplier value by 1
      const newMultiplier =
        1 + Zen.DataManager.getValue<number>(General.Data.CURRENT_MULTIPLIER);

      // Set the updated multiplier
      this.put(
        new Zen.SetDataAction(General.Data.CURRENT_MULTIPLIER, newMultiplier)
      );

      // Show the multiplier increment animation/message
      this.put(
        new Zen.MessagePostAction(
          Multiplier.Operations.DO_PRESENT_MULTIPLIER_INCREMENT,
          { text: `x${newMultiplier}` }
        )
      );

      // Wait until multiplier animation completes
      this.put(
        new Zen.MessageListenAction(
          Multiplier.Notifications.ON_MULTIPLIER_PRESENTATION_COMPLETE
        )
      );
    }
  }
}
