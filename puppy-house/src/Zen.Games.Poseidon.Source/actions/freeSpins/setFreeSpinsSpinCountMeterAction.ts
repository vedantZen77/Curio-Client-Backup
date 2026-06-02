/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Updates the Free Spins spin count meter display, showing how many spins
   * have been completed out of the total awarded spins.
   *
   * If the action is triggered at spin initiation (`onSpin = true`), the remaining
   * spin count is decremented before updating the meter.
   */
  export class SetFreeSpinsSpinCountMeterAction extends Zen.BaseAction {
    public static readonly ACTIVE_MULTIPLIER_TOKEN_KEY: string =
      "WildMultiplierActiveMultipliers";

    public static readonly MULTIPLIER_FAMILY_TOKEN_KEY: string =
      "SelectedFreeSpinMultiplierFamily";

    private _onSpin: boolean = false;

    /**
     * Constructs a new SetFreeSpinsSpinCountMeterAction.
     * @param onSpin If true, the spin is about to start, so we pre-decrement the remaining count.
     */
    public constructor(onSpin?: boolean) {
      super();
      this._onSpin = onSpin === true;
    }

    /**
     * Executes the action.
     * - Retrieves the total awarded and remaining free spins.
     * - Optionally decrements the remaining count (if spin is starting).
     * - Calculates and formats the display text: "X / Y"
     * - Sends a message to update the UI with the new spin count text.
     * - Completes the action.
     */
    public execute(): void {
      // Get the number of awarded free spins
      let fsAwarded = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_AWARDED,
        "FreeSpins"
      );

      // Get the number of remaining free spins
      let fsRemaining = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_REMAINING,
        "FreeSpins"
      );

      if (
        (isNaN(fsAwarded) || fsAwarded <= 0) ||
        (isNaN(fsRemaining) || fsRemaining < 0)
      ) {
        const spinResult: any = Zen.DataManager.getValue(
          Zen.Slots.SlotData.SPIN_RESULT
        );

        if (spinResult) {
          if (
            (isNaN(fsAwarded) || fsAwarded <= 0) &&
            Zen.Utilities.exists(spinResult.freeSpinsAwarded)
          ) {
            fsAwarded = Number(spinResult.freeSpinsAwarded);
          }

          if (
            (isNaN(fsRemaining) || fsRemaining < 0) &&
            Zen.Utilities.exists(spinResult.freeSpinsRemaining)
          ) {
            fsRemaining = Number(spinResult.freeSpinsRemaining);
          }

          const stages: any = spinResult.stages;
          if (
            (isNaN(fsAwarded) || fsAwarded <= 0 || isNaN(fsRemaining) || fsRemaining < 0) &&
            Zen.Utilities.exists(stages)
          ) {
            const primaryStage: string | undefined = spinResult.currentStage;
            const secondaryStage: string | undefined = spinResult.nextStage;

            const candidateStageNames: string[] = [];
            if (Zen.Utilities.exists(primaryStage)) {
              candidateStageNames.push(primaryStage as string);
            }
            if (
              Zen.Utilities.exists(secondaryStage) &&
              secondaryStage !== primaryStage
            ) {
              candidateStageNames.push(secondaryStage as string);
            }
            candidateStageNames.push(
              "SuperFreeSpins",
              "MaxFreeSpins",
              "FreeSpins"
            );

            let stage: any;
            for (const candidate of candidateStageNames) {
              if (Zen.Utilities.exists(stages[candidate])) {
                stage = stages[candidate];
                break;
              }
            }

            if (stage) {
              if (
                (isNaN(fsAwarded) || fsAwarded <= 0) &&
                Zen.Utilities.exists(stage.freeSpinsAwarded)
              ) {
                fsAwarded = Number(stage.freeSpinsAwarded);
              }

              if (
                (isNaN(fsRemaining) || fsRemaining < 0) &&
                Zen.Utilities.exists(stage.freeSpinsRemaining)
              ) {
                fsRemaining = Number(stage.freeSpinsRemaining);
              }
            }
          }
        }
      }

      let fsText: string;
      let fsRemainingText: string;
      let activeMultiplierText: string = "";
      let activeMultipliers: number[] = [];

      // Store the original remaining count before any decrement
      // This is used to determine if we should show "Last Free Spin"
      const originalFsRemaining = fsRemaining;

      // If either value is not a valid number, clear the display
      if (isNaN(fsRemaining) || isNaN(fsAwarded)) {
        fsText = "";
        fsRemainingText = "";
      } else {
        // If triggered on spin, reduce remaining count by 1 (but not below zero)
        if (this._onSpin && fsRemaining > 0) {
          fsRemaining--;
        }

        // Format display as "X / Y" where X = completed, Y = total
        const fsCompleted = fsAwarded - fsRemaining;
        fsText = `${fsCompleted} / ${fsAwarded}`;

        const remainingDisplay = Math.max(fsRemaining, 0);
        const paddedRemaining = (remainingDisplay < 10 ? "0" : "") + remainingDisplay.toString();
        fsRemainingText = paddedRemaining;
      }

      // Send update message to UI to show the current spin count
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_SPIN_COUNT_METER, {
        text: fsText,
      });

      // Send update for the remaining spins label
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_SPINS_REMAINING_METER, {
        text: fsRemainingText,
      });

      // Check if this is the last free spin
      // Show "Last Free Spin" when fsRemaining is 0 after decrement
      // (meaning the last spin is currently running or about to run)
      // When _onSpin is true and we decrement from 1 to 0, we're starting the last spin
      // When _onSpin is false and fsRemaining is 0, the last spin is already running
      const isLastSpin = !isNaN(fsRemaining) && fsRemaining === 0;

      // Send visibility message for "Last Free Spin" text and "Free Spins Left" header
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_LAST_FREE_SPIN_VISIBILITY, {
        show: isLastSpin,
      });

      activeMultipliers =
        SetFreeSpinsSpinCountMeterAction.getActiveMultipliersFromToken();
      // Format as 2 values per line: "2X 3X\n4X 5X"
      const multiplierStrings = activeMultipliers.map(m => `${m}X`);
      const lines: string[] = [];
      for (let i = 0; i < multiplierStrings.length; i += 2) {
        lines.push(multiplierStrings.slice(i, i + 2).join(" "));
      }
      activeMultiplierText = lines.join("\n");

      Zen.DataManager.setValue(
        Game.General.Data.FREESPIN_ACTIVE_MULTIPLIERS,
        activeMultipliers
      );

      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_ACTIVE_MULTIPLIERS, {
        text: activeMultiplierText,
      });

      // Finish action
      this.complete();
    }

    private static getNumberListFromToken(id: string): number[] {
      const rawValue = Zen.DataManager.getValue<any>(
        Zen.Slots.GameServiceData.TOKEN,
        id
      );

      if (!Zen.Utilities.exists(rawValue)) {
        return [];
      }

      const stringValue =
        typeof rawValue === "string"
          ? rawValue
          : rawValue?.value ?? String(rawValue ?? "");

      if (!stringValue) {
        return [];
      }

      return stringValue
        .split(/[,\s]+/)
        .map((entry) => Number(entry))
        .filter((value) => !isNaN(value));
    }

    public static getActiveMultipliersFromToken(): number[] {
      // Prefer explicit WildMultiplierActiveMultipliers token when present
      const fromActiveList =
        SetFreeSpinsSpinCountMeterAction.getNumberListFromToken(
          SetFreeSpinsSpinCountMeterAction.ACTIVE_MULTIPLIER_TOKEN_KEY
        );
      if (fromActiveList.length > 0) {
        return fromActiveList;
      }

      // Fallback to multiplier family values from InGameProgress
      const fromFamily = SetFreeSpinsSpinCountMeterAction.getNumberListFromToken(
        SetFreeSpinsSpinCountMeterAction.MULTIPLIER_FAMILY_TOKEN_KEY
      );
      if (fromFamily.length > 0) {
        return fromFamily;
      }

      // For MAX free spins, default to 100X if no token values are found
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      if (
        gameState === GameStates.MAX_FREE_SPINS_STARTED ||
        gameState === GameStates.MAX_FREE_SPINS ||
        gameState === GameStates.MAX_FREE_SPINS_COMPLETE
      ) {
        return [100];
      }

      return [];
    }
  }
}
