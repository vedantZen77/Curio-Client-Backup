/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * Interface for cascade data for SHOW_WAYS_PAY_INFO
   */
  export interface IWaysWinPayInfo {
    /**
     * Cascade data for the ways wins
     */
    cascades: Zen.Slots.ICascadeResult;
  }

  /**
   * An action builder which processes a single cascadeResult from the current spin. This handles full sequencing
   * pertinent to the singular cascade, including its associated win presentation and state resets.
   */
  export class ProcessCascadeActionBuilder extends Zen.BaseActionBuilder {
    private _cascadeResult: Zen.Slots.ICascadeResult;
    private _cascadeIndex: number;
    private _isFinalActualCascade: boolean;

    public constructor(
      actionQueue: Zen.IActionQueue,
      cascadeResult: Zen.Slots.ICascadeResult,
      cascadeIndex: number,
      isFinalActualCascade: boolean
    ) {
      super(actionQueue);

      this._cascadeResult = cascadeResult;
      this._cascadeIndex = cascadeIndex;
      this._isFinalActualCascade = isFinalActualCascade;

      /* DEBUG_START */
      this.debugParams = { cascadeResult, cascadeIndex };
      /* DEBUG_END */
    }

    protected buildOnConditionsPass(): void {
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      this.disableSpinButtonIfNeeded(gameState);
      this.applyInitialWinDelay();
      this.postWaysPayInfo();
      
      // Check for multiplier BEFORE win presentation and show popup first if multiplier > 1
      this.processMultiplierPopupIfNeeded();
      
      this.processCascadeWinPresentation();
      this.resetQuickStopFlag();
      this.performMatrixCascades();
      this.handleRetriggersIfNeeded(gameState);
      this.finalizeWinPresentationIfNeeded(spinResult);
    }

    private disableSpinButtonIfNeeded(gameState: string): void {
      if (
        Zen.ArrayUtilities.contains(
          GameDataContainer.BASE_GAME_END_ROUND_STATES,
          gameState
        )
      ) {
        this.put(
          new Zen.Console.SpinButtonNowSpinningAction(
            Zen.Console.SpinButtonStates.STATE_DISABLED,
            undefined,
            true
          )
        );
      }
    }

    private applyInitialWinDelay(): void {
      // Skip delays in turbo mode for faster win presentation
      const isTurboSpin = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.DO_TURBO_SPIN
      );
      const isForcedTurbo = Zen.DataManager.getValue<boolean>(
        Game.General.Data.FORCED_TURBO_ACTIVE
      ) === true;
      
      if (isTurboSpin || isForcedTurbo) {
        // Skip delay in turbo mode
        return;
      }
      
      const timingKey =
        this._cascadeIndex === 0
          ? "delayBeforeInitialWinPresentation"
          : "delayBeforeCascadeWinPresentation";
      this.put(new ApplyGameTimingAction(timingKey));
    }

    private postWaysPayInfo(): void {
      const waysPayParcel: IWaysWinPayInfo = {
        cascades: this._cascadeResult,
      };
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.WinPresentationMessage.SHOW_WAYS_PAY_INFO,
          waysPayParcel,
          true
        )
      );
    }

    private resetQuickStopFlag(): void {
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.SymbolMatrixInputs.RESET,
          undefined,
          true
        )
      );
    }

    private performMatrixCascades(): void {
      this.put(
        new PerformConcurrentMatrixCascadesAction(
          this._cascadeResult,
          this._cascadeIndex
        )
      );
    }

    private handleRetriggersIfNeeded(gameState: string): void {
      if (
        gameState === GameStates.FREE_SPINS ||
        gameState === GameStates.BONUS_STARTED_FREE_SPINS ||
        gameState === GameStates.SUPER_FREE_SPINS ||
        gameState === GameStates.MAX_FREE_SPINS
      ) {
        const retriggerIndicesAtEndOfCascade =
          GameUtilities.getBonusMatrixScatterSymbolPositions(
            this._cascadeResult.endState
          );
      }
    }

    private finalizeWinPresentationIfNeeded(
      spinResult: Zen.Slots.ISpinResult
    ): void {
      if (this._isFinalActualCascade) {
        const winContext = new WinPresentationContext();
        winContext.isRefresh = false;
        winContext.cascadeIndex = this._cascadeIndex;
        winContext.spinResult = spinResult;

        // Check if turbo spin is active
        const isTurboSpin = Zen.DataManager.getValue<boolean>(
          Zen.Slots.GameData.DO_TURBO_SPIN
        );
        const isForcedTurbo = Zen.DataManager.getValue<boolean>(
          Game.General.Data.FORCED_TURBO_ACTIVE
        ) === true;

        // Skip delays in turbo mode for faster win presentation
        if (!isTurboSpin && !isForcedTurbo) {
          // If this spin had a wild win multiplier popup, delay the final win
          // summary so it starts only after the multiplier popup sequence has
          // finished. This prevents the multiplier popup and win summary from
          // overlapping on screen.
          const maxMultiplierForFinalCascade = this.findMaxMultiplierInCascade(
            this._cascadeResult
          );
          if (maxMultiplierForFinalCascade > 1) {
            this.put(
              new ApplyGameTimingAction(
                "delayBeforeFinalWinSummaryAfterMultiplier"
              )
            );
          }

          this.put(new ApplyGameTimingAction("delayBeforeFinalCascadeCountup"));
        }

        this.put(new WinPresentationAction(winContext));
      }
    }

    /**
     * Process multiplier popup BEFORE win presentation if multiplier > 1.
     * This ensures the user sees the multiplier before symbols explode.
     */
    private processMultiplierPopupIfNeeded(): void {
      // Only check multiplier for the first cascade (cascadeIndex === 0)
      // as multiplier is determined at the start of the spin
      if (this._cascadeIndex !== 0) {
        return;
      }

      const maxMultiplier = this.findMaxMultiplierInCascade(this._cascadeResult);
      
      if (maxMultiplier > 1) {
        // Check if turbo spin is active
        const isTurboSpin = Zen.DataManager.getValue<boolean>(
          Zen.Slots.GameData.DO_TURBO_SPIN
        );
        const isForcedTurbo = Zen.DataManager.getValue<boolean>(
          Game.General.Data.FORCED_TURBO_ACTIVE
        ) === true;

        // Show multiplier popup and wait for completion before continuing
        const multiplierAction = new ShowMultiplierAction(maxMultiplier, isTurboSpin);
        this.put(multiplierAction);
        
        // In turbo mode, skip waiting for multiplier completion to speed up win presentation
        // Post ON_MULTIPLIER_COMPLETE immediately so win presentation can start right away
        if (isTurboSpin || isForcedTurbo) {
          // Post the completion message immediately to skip the wait
          this.put(
            new Zen.MessagePostAction(
              Transition.Notifications.ON_MULTIPLIER_COMPLETE,
              undefined,
              true
            )
          );
        } else {
          // Wait for multiplier popup to complete before showing win presentation
          this.put(
            new Zen.MessageListenAction(
              Transition.Notifications.ON_MULTIPLIER_COMPLETE
            )
          );
        }
      }
    }

    /**
     * Process a cascade result's win presentation.
     */
    private processCascadeWinPresentation(): void {
      const gameState: string = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      const hasTriggerSequences =
        Zen.Utilities.exists(this._cascadeResult.triggerSequences?.sequences) &&
        this._cascadeResult.triggerSequences.sequences.length > 0;

      if (spinResult.winAmount > 0 || hasTriggerSequences) {
        const winContext = new WinPresentationContext();
        winContext.isRefresh = false;
        winContext.gameState = gameState;
        winContext.triggerSequenceCollection =
          this._cascadeResult.triggerSequences;
        winContext.winSequenceCollection = this._cascadeResult.winSequences;
        winContext.cascadeIndex = this._cascadeIndex;
        winContext.spinResult = spinResult;

        this.put(new WinPresentationAction(winContext));
      }

      let runningWin = Zen.DataManager.getValue<number>(
        Zen.Slots.WinPresentationData.RUNNING_WIN
      );
      let runningTotalWin = Zen.DataManager.getValue<number>(
        Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN
      );

      runningWin += this._cascadeResult.winAmount;
      runningTotalWin += this._cascadeResult.totalWinAmount;

      Zen.DataManager.setValue<number>(
        Zen.Slots.WinPresentationData.RUNNING_WIN,
        runningWin
      );
      Zen.DataManager.setValue<number>(
        Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN,
        runningTotalWin
      );

      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN,
          runningWin,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR,
          undefined,
          true
        )
      );
    }

    /**
     * Finds the maximum multiplier value from win sequences in a cascade.
     * Accesses raw packet data from AnvilSlotResult to extract multipliers.
     * @param cascadeResult The cascade result to check
     * @returns The maximum multiplier value found, or 0 if none found
     */
    private findMaxMultiplierInCascade(cascadeResult: Zen.Slots.ICascadeResult): number {
      let maxMultiplier = 0;

      // Try to access raw packet data from AnvilSlotResult
      try {
        const slotData = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
          Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
        );

        if (slotData && slotData.stages) {
          // Parse cascade ID to get stage name and spin index
          // Format is "StageName:SpinIndex" (e.g., "BaseGame:0")
          const cascadeIdParts = cascadeResult.id.split(":");
          if (cascadeIdParts.length >= 2) {
            const stageName = cascadeIdParts[0];
            const spinIndex = parseInt(cascadeIdParts[1], 10);

            const stage = slotData.stages[stageName];
            if (stage && stage.rawStageResponse) {
              // Access raw packet response: Response.Slot.Stage[].Spins.Spin[].Win[].attributes.multiplier
              if (stage.rawStageResponse.Spins && stage.rawStageResponse.Spins.Spin) {
                const spins = Zen.ArrayUtilities.wrapAsArray(stage.rawStageResponse.Spins.Spin);

                if (spinIndex >= 0 && spinIndex < spins.length) {
                  const spin = spins[spinIndex];

                  // Check for Win objects in this spin
                  if (spin.Win) {
                    const wins = Zen.ArrayUtilities.wrapAsArray(spin.Win);

                    for (let winIndex = 0; winIndex < wins.length; winIndex++) {
                      const win = wins[winIndex];

                      // Check for multiplier in attributes
                      if (win.attributes && win.attributes.multiplier !== undefined) {
                        const multiplierValue = parseInt(String(win.attributes.multiplier), 10);

                        if (!isNaN(multiplierValue) && multiplierValue > 0 && multiplierValue > maxMultiplier) {
                          maxMultiplier = multiplierValue;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      } catch (e) {
        // Error accessing raw packet; fall back to cascade win/trigger sequences
      }

      // Also check cascade win sequences (in case multipliers were stored there)
      if (cascadeResult.winSequences?.sequences) {
        for (let i = 0; i < cascadeResult.winSequences.sequences.length; i++) {
          const sequence = cascadeResult.winSequences.sequences[i];
          if (sequence.multipliers && sequence.multipliers.length > 0) {
            const sequenceMax = Math.max(...sequence.multipliers);
            if (sequenceMax > maxMultiplier) {
              maxMultiplier = sequenceMax;
            }
          }
        }
      }

      // Check cascade trigger sequences
      if (cascadeResult.triggerSequences?.sequences) {
        for (let i = 0; i < cascadeResult.triggerSequences.sequences.length; i++) {
          const sequence = cascadeResult.triggerSequences.sequences[i];
          if (sequence.multipliers && sequence.multipliers.length > 0) {
            const sequenceMax = Math.max(...sequence.multipliers);
            if (sequenceMax > maxMultiplier) {
              maxMultiplier = sequenceMax;
            }
          }
        }
      }

      return maxMultiplier;
    }
  }
}
