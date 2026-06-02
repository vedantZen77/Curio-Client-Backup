/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />
/// <reference path="../../actions/transitions/transitionToFreeSpinsAction.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * End of round handler for transitioning into free spins.
   * Handles transition from FreeSpinsChoice → FreeSpins (after option selection).
   */
  export class FreeSpinsStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning into free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Get the slot result to check if we're coming from FreeSpinsChoice
      const slotResult: Zen.GameServiceAdapter.AnvilSlotResult =
        Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
          Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
        );

      // console.log(
      //   "[FREE SPINS STARTED FINISH ROUND] ========================================"
      // );
      // console.log(
      //   "[FREE SPINS STARTED FINISH ROUND] Slot Result Current Stage:",
      //   slotResult?.currentStage
      // );
      // console.log(
      //   "[FREE SPINS STARTED FINISH ROUND] Slot Result Next Stage:",
      //   slotResult?.nextStage
      // );
      // console.log(
      //   "[FREE SPINS STARTED FINISH ROUND] ========================================"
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

      // Coming from FreeSpinsChoice after option selection - transition to actual free spins
      const freeSpinsAwarded =
        Zen.DataManager.getValue<number>(
          Zen.Slots.SlotData.FREE_SPINS_AWARDED,
          "FreeSpins"
        ) ??
        this._roundContext?.spinResult?.freeSpinsAwarded ??
        0;
      const totalWinAmount =
        this._roundContext?.spinResult?.totalWinAmount ?? 0;

      // Play the actual transition into free spins so that all assets/FX appear
      // TransitionToFreeSpinsAction already handles showing the console via CompleteTransitionFromFeatureAction
      // after the transition completes, so we don't need to show it again here
      this.put(
        new TransitionToFreeSpinsAction(
          freeSpinsAwarded,
          0,
          false,
          totalWinAmount,
          false
        )
      );

      // Enable console controls after transition completes
      // (Console visibility is already handled by CompleteTransitionFromFeatureAction inside TransitionToFreeSpinsAction)
      const allowedStates = Zen.DataManager.getValue<string[]>(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );
      this.put(new Zen.Console.EnableConsoleControlsAction(allowedStates));

      // Update spin button to show it's ready for free spin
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
