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
        gameState === GameStates.BONUS_STARTED_FREE_SPINS
      ) {
        const retriggerIndicesAtEndOfCascade =
          GameUtilities.getBonusMatrixScatterSymbolPositions(
            this._cascadeResult.endState
          );
        if (retriggerIndicesAtEndOfCascade.length >= 3) {
          this.put(
            new SetIndexedSymbolsToAnimationStateAction(
              GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
              SymbolAnimationStates.RETRIGGER,
              retriggerIndicesAtEndOfCascade
            )
          );
        }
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
          Zen.Slots.GameData.DO_TURBO_SPIN,
        );
        const isForcedTurbo =
          Zen.DataManager.getValue<boolean>(
            Game.General.Data.FORCED_TURBO_ACTIVE,
          ) === true;

        // Skip delays in turbo mode for faster win presentation
        if (!isTurboSpin && !isForcedTurbo) {
          this.put(new ApplyGameTimingAction("delayBeforeFinalCascadeCountup"));
        }
        this.put(new WinPresentationAction(winContext));
      }
    }

    /**
     * Process a cascade result's win presentation.
     */
    private processCascadeWinPresentation(): void {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      const hasTriggerSequences =
        Zen.Utilities.exists(this._cascadeResult.triggerSequences?.sequences) &&
        this._cascadeResult.triggerSequences.sequences.length > 0;

      if (spinResult.winAmount > 0 || hasTriggerSequences) {
        const winContext = new WinPresentationContext();
        winContext.isRefresh = false;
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

  }
}
