/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishPickBonusActionBuilder.ts" />

module Game {
  /**
   * Handler for completion of the pick bonus when returning to free spins.
   */
  export class PickBonusCompleteToFreeSpinsFinishBonusActionBuilder extends BaseFinishPickBonusActionBuilder {
    /**
     * Main handler when pick bonus completes and player returns to free spins.
     */
    protected buildOnConditionsPass(): void {
      const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      this.resetPotAndRestoreMatrices(spinResult);
      this.transitionToFreeSpinsVisualState(spinResult);
      this.finalizePickBonusTransition();
    }

    /**
     * Reset pot collection and restore symbol matrices to continue free spins state.
     */
    private resetPotAndRestoreMatrices(
      spinResult: Zen.Slots.ISpinResult
    ): void {
      // Reset token collection visuals to the initial tier
      this.put(
        new Zen.MessagePostAction(
          JackpotToken.Operations.DO_RESET_TOKEN_COUNT,
          undefined,
          true
        )
      );

      // Restore symbol matrices (i.e., board state) to pre-bonus visuals
      this.put(new RestoreSymbolMatricesAction());

      // Set current multiplier to the one carried from spin result
      this.put(
        new Zen.SetDataAction(
          General.Data.CURRENT_MULTIPLIER,
          spinResult.activeMultiplier
        )
      );
    }

    /**
     * Visually transition into Free Spins state.
     */
    private transitionToFreeSpinsVisualState(
      spinResult: Zen.Slots.ISpinResult
    ): void {
      this.put(
        new TransitionToFreeSpinsAction(
          undefined, // No specific free spin type
          0, // No delay
          true, // Is returning
          spinResult.totalWinAmount,
          true // Auto transition
        )
      );
    }

    /**
     * Clean up Pick Bonus and trigger Mega Win if applicable.
     */
    private finalizePickBonusTransition(): void {
      // Transition out of Pick Bonus mode
      this.put(new TransitionFromPickBonusAction());

      // Post message that Pick Bonus feature is complete
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
          GameFeature.PICK_BONUS
        )
      );

      // Possibly show Mega Win notification if threshold met
      this.put(new MegaWinNotificationAction());
    }
  }

  ActionBuilders.FINISH_BONUS[GameStates.BONUS_COMPLETE_FREE_SPINS] =
    PickBonusCompleteToFreeSpinsFinishBonusActionBuilder;
}
