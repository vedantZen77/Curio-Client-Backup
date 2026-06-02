/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />
/// <reference path="../../actions/transitions/transitionToFreeSpinsAction.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * End of round handler for transitioning into super free spins.
   * Handles transition from FreeSpinsChoice → SuperFreeSpins (after option selection).
   */
  export class SuperFreeSpinsStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning into super free spins.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Get the slot result to check if we're coming from FreeSpinsChoice
      const slotResult: Zen.GameServiceAdapter.AnvilSlotResult =
        Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
          Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
        );

      // console.log(
      //   "[SUPER FREE SPINS STARTED FINISH ROUND] ========================================"
      // );
      // console.log(
      //   "[SUPER FREE SPINS STARTED FINISH ROUND] Slot Result Current Stage:",
      //   slotResult?.currentStage
      // );
      // console.log(
      //   "[SUPER FREE SPINS STARTED FINISH ROUND] Slot Result Next Stage:",
      //   slotResult?.nextStage
      // );
      // console.log(
      //   "[SUPER FREE SPINS STARTED FINISH ROUND] ========================================"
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

      // Stop any ongoing win presentation.
      this.put(new InterruptWinPresentationAction());

      // Reset multiplier to 1 at start of super free spins.
      this.put(new Zen.SetDataAction(General.Data.CURRENT_MULTIPLIER, 1));

      // Post message to differentiate SuperFreeSpins stage BEFORE transition starts
      // This ensures the background sprite switches to Super skin during the transition
      this.put(new Zen.MessagePostAction(General.Notifications.ON_SUPER_FREE_SPINS_STARTED, undefined, true));

      // Coming from FreeSpinsChoice after option selection - transition to actual super free spins
      const freeSpinsAwarded =
        Zen.DataManager.getValue<number>(
          Zen.Slots.SlotData.FREE_SPINS_AWARDED,
          "SuperFreeSpins"
        ) ??
        resolveFreeSpinsMetricFromSpinResult(
          this._roundContext?.spinResult,
          "freeSpinsAwarded"
        ) ??
        this._roundContext?.spinResult?.freeSpinsAwarded ??
        0;
      const totalWinAmount =
        this._roundContext?.spinResult?.totalWinAmount ?? 0;

      // Play the actual transition into super free spins so that all assets/FX appear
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

      // Update spin button to show it's ready for free spin.
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );
    }
  }

  export function resolveFreeSpinsMetricFromSpinResult(
    spinResult: Zen.Slots.ISpinResult,
    metric: "freeSpinsAwarded" | "freeSpinsRemaining"
  ): number | undefined {
    if (!Zen.Utilities.exists(spinResult)) {
      return undefined;
    }

    const convert = (value: any): number | undefined => {
      if (!Zen.Utilities.exists(value)) {
        return undefined;
      }
      const numericValue = Number(value);
      return isNaN(numericValue) ? undefined : numericValue;
    };

    const directValue = convert((spinResult as any)[metric]);
    if (directValue !== undefined) {
      return directValue;
    }

    const stages = (spinResult as any).stages;
    if (!Zen.Utilities.exists(stages)) {
      return undefined;
    }

    const stageCandidates: Array<string | undefined> = [
      (spinResult as any).currentStage,
      (spinResult as any).nextStage,
      "SuperFreeSpins",
      "MaxFreeSpins",
      "FreeSpins",
    ];

    for (const stageName of stageCandidates) {
      if (!Zen.Utilities.exists(stageName)) {
        continue;
      }

      const stage = stages[stageName];
      if (Zen.Utilities.exists(stage)) {
        const stageValue = convert(stage[metric]);
        if (stageValue !== undefined) {
          return stageValue;
        }
      }
    }

    return undefined;
  }

  ActionBuilders.FINISH_ROUND[GameStates.SUPER_FREE_SPINS_STARTED] =
    SuperFreeSpinsStartedFinishRoundActionBuilder;
}

