module Game {
  /**
   * Set the animation state of vis area symbols during the win presentation.
   */
  export class SetWinCycleSymbolsToAnimationStateAction extends Zen.BaseAction {
    private _animationStates: string[];
    private _matrix: Zen.Slots.ISymbolMatrix;
    private _animationKey: string;
    private _depthOrder: any[];

    /**
     * Creates a new SetWinCycleSymbolsToAnimationStateAction instance.
     * @param animationStates The animation states to set each symbol to.
     * @param matrixName The matrix whose symbol animation states should be set.
     * @param animationKey (Optional) The animation key to use for the win animation.
     */
    public constructor(
      animationStates: string[],
      matrix: Zen.Slots.ISymbolMatrix,
      animationKey?: string
    ) {
      super();
      this._animationStates = animationStates;
      this._matrix = matrix;
      this._animationKey = animationKey;

      this._depthOrder =
        Zen.Engine.game.gameConfig.configSettings["symbolDepthOrder"];
    }

    /**
     * Releases resources held by this object.
     */
    public destroy(): void {
      super.destroy();
      this._animationStates = undefined;
    }

    /**
     * Executes this action. This action is completed immediately.
     */
    public execute(): void {
      let symbols: Zen.Slots.IDisplaySymbol[] = [];

      // Get the reel heights data to determine symbol heights
      const reelHeights = Zen.DataManager.getValue<number[]>(
        Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS
      );

      const isReelSpinning = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_SPINNING
      ) === true;

      // Post at most once per category per action execution to avoid spam if multiple matching symbols exist.
      const postedSummaryHeightByMessageCode: { [code: string]: boolean } = {};

      // console.log(
      //   "[SetWinCycleSymbolsToAnimationState] Starting - Animation States Count:",
      //   this._animationStates.length,
      //   "| Has ReelHeights:",
      //   !!reelHeights,
      //   "| Is Reel Spinning:",
      //   isReelSpinning,
      //   "| Animation Key:",
      //   this._animationKey
      // );

      for (let i = 0; i < this._animationStates.length; ++i) {
        // Only set states for those indices which are defined
        if (this._animationStates[i] === undefined) {
          continue;
        }

        const cell = this._matrix.getCellAt(i);
        if (cell) {
          const symbol = cell.getSymbol();
          if (!symbol) {
            continue;
          }

          symbols.push(symbol);

          let stateToApply = this._animationStates[i];
          // Calculate column index directly from vis area index
          // Vis area is organized as: index = (column * rows) + row
          // So: column = Math.floor(index / rows)
          const columnIndex = Math.floor(i / this._matrix.size.y);
          const symbolName = symbol.symbolName;
          const symbolContent = symbol.symbolContent;

          // Handle "summary" state - check if symbol has height-based summary states (summaryHeight2-summaryHeight8)
          if (
            stateToApply === "summary" ||
            stateToApply === Zen.Slots.SymbolAnimationStates.SUMMARY
          ) {
            // Check if turbo spin is enabled
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
            );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.SystemSettingData.TURBO_SPIN
            );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

            // Check if symbol has summaryHeight or summaryTurboHeight states
            let hasSummaryHeightStates = false;
            let hasSummaryTurboHeightStates = false;
            if (symbolContent && symbolContent.animationStates) {
              // Check for summaryHeight2 through summaryHeight8
              for (let height = 2; height <= 8; height++) {
                const summaryHeightStateName = "summaryHeight" + height;
                const summaryTurboHeightStateName = "summaryTurboHeight" + height;
                if (symbolContent.animationStates[summaryHeightStateName]) {
                  hasSummaryHeightStates = true;
                }
                if (symbolContent.animationStates[summaryTurboHeightStateName]) {
                  hasSummaryTurboHeightStates = true;
                }
                if (hasSummaryHeightStates || hasSummaryTurboHeightStates) {
                  break;
                }
              }
            }

            // Only apply height-specific summary states for high symbols (those with summaryHeight states)
            // IMPORTANT: Don't apply height-specific states if reels are currently spinning, as the new
            // spin result may have different reel heights causing UI breakage. Only apply when reels are stopped.
            if ((hasSummaryHeightStates || hasSummaryTurboHeightStates) && reelHeights && !isReelSpinning) {
              const symbolHeight =
                reelHeights[columnIndex] !== undefined
                  ? reelHeights[columnIndex]
                  : 4;

              // Clamp height to valid range (2-8)
              const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

              // Try turbo height state first if turbo spin is enabled, fall back to normal height state if it doesn't exist
              let heightStateName: string;
              if (isTurboSpin && hasSummaryTurboHeightStates) {
                const turboStateName = "summaryTurboHeight" + clampedHeight;
                // Check if turbo state actually exists in symbol's animation states
                if (symbolContent && symbolContent.animationStates && symbolContent.animationStates[turboStateName]) {
                  heightStateName = turboStateName;
                } else {
                  // Fall back to normal height state if turbo state doesn't exist
                  heightStateName = "summaryHeight" + clampedHeight;
                }
              } else {
                heightStateName = "summaryHeight" + clampedHeight;
              }
              
              // Always use height-specific summary state if we determined one, even if it doesn't exist in the check
              // The animation system will handle missing states gracefully
              stateToApply = heightStateName;
            }
          }

          // Handle when stateToApply is already a summaryHeight[2-8] state - replace with summaryTurboHeight if turbo spin is enabled
          const summaryHeightMatch = stateToApply.match(/^summaryHeight([2-8])$/);
          if (summaryHeightMatch) {
            // Check if turbo spin is enabled
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
            );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.SystemSettingData.TURBO_SPIN
            );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

            // If turbo spin is enabled, replace summaryHeight with summaryTurboHeight
            if (isTurboSpin && symbolContent && symbolContent.animationStates) {
              const height = summaryHeightMatch[1];
              const turboStateName = "summaryTurboHeight" + height;
              
              // Only replace if the turbo state exists for this symbol
              if (symbolContent.animationStates[turboStateName]) {
                stateToApply = turboStateName;
              }
            }
          }

          if (
            WinSequenceContext.requiresHeightAwareState( stateToApply )
          ) {
            const overrideState = this.getHeightOverrideState(
              symbol,
              columnIndex,
              reelHeights
            );

            if (overrideState) {
              stateToApply = overrideState;
            }
          }

          // If a Wild / High / Low symbol is about to apply a summaryHeight-based animation, notify audio.
          // These messages are consumed by an audio source to trigger symbol-specific SFX.
          const isSummaryHeightState = /^summary(Turbo)?Height[2-8]$/.test(stateToApply);
          if (isSummaryHeightState) {
            const resolvedSymbolName = (symbolName || "").toString();
            // console.log("Symbol Name - ", resolvedSymbolName);

            const isWildOrSym0 =
              resolvedSymbolName === "Wild" ||
              resolvedSymbolName === "Sym0" ||
              resolvedSymbolName.indexOf("Sym0") === 0;

            // High symbols: High1–High5 (including AB variants) and Sym1–Sym5 fallbacks.
            let isHighSymbol = false;
            let highTier: number = 0;
            const highMatch = resolvedSymbolName.match(/^High([1-5])/);
            if (highMatch) {
              isHighSymbol = true;
              highTier = parseInt(highMatch[1], 10);
            } else {
              const symHighMatch = resolvedSymbolName.match(/^Sym?([1-5])$/);
              if (symHighMatch) {
                isHighSymbol = true;
                highTier = parseInt(symHighMatch[1], 10);
              }
            }

            const isLowSymbol =
              resolvedSymbolName.indexOf("Low") === 0 ||
              resolvedSymbolName === "Sym6" ||
              resolvedSymbolName === "Sym7" ||
              resolvedSymbolName === "Sym8" ||
              resolvedSymbolName === "Sym9" ||
              resolvedSymbolName === "Sym10" ||
              resolvedSymbolName === "Sym11";

            let messageCode: string | undefined;
            if (isWildOrSym0) {
              messageCode =
                "Config.Audio.Notifications.WILD_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
            } else if (isHighSymbol) {
              switch (highTier) {
                case 1:
                  messageCode =
                    "Config.Audio.Notifications.HIGH1_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
                  break;
                case 2:
                  messageCode =
                    "Config.Audio.Notifications.HIGH2_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
                  break;
                case 3:
                  messageCode =
                    "Config.Audio.Notifications.HIGH3_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
                  break;
                case 4:
                  messageCode =
                    "Config.Audio.Notifications.HIGH4_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
                  break;
                case 5:
                  messageCode =
                    "Config.Audio.Notifications.HIGH5_SYMBOL_SUMMARY_HEIGHT_ANIMATION_STATE";
                  break;
              }
            } else if (isLowSymbol) {
              messageCode =
                "Config.Audio.Notifications.LOW_SYMBOLS_SUMMARY_HEIGHT_ANIMATION_STATE";
            }

            if (
              messageCode &&
              postedSummaryHeightByMessageCode[messageCode] !== true
            ) {
              postedSummaryHeightByMessageCode[messageCode] = true;
              Zen.Message.postPriority(messageCode, {
                symbolName: resolvedSymbolName,
                animationState: stateToApply,
                columnIndex,
                visAreaIndex: i,
              });
            }
          }

          // Always try to set the animation state - let the animation system handle missing states
          // Only catch actual errors to prevent circular reference issues
          try {
            symbol.setAnimationState(stateToApply, this._animationKey);
          } catch (error) {
            // Silently ignore errors - the animation system will handle missing states
          }
        }
      }

      this.complete();
    }

    private getHeightOverrideState(
      symbol: Zen.Slots.IDisplaySymbol,
      columnIndex: number,
      reelHeights: number[]
    ): string | undefined {
      if (!symbol) {
        return undefined;
      }

      const currentState = symbol.getAnimationState
        ? symbol.getAnimationState()
        : "";

      if (currentState && /^Height([2-8])$/.test(currentState)) {
        return currentState;
      }

      const symbolContent = symbol.symbolContent;
      if (!symbolContent || !symbolContent.animationStates) {
        return undefined;
      }

      let hasHeightStates = false;
      for (let height = 2; height <= 8; height++) {
        if (symbolContent.animationStates["Height" + height]) {
          hasHeightStates = true;
          break;
        }
      }

      if (!hasHeightStates || !reelHeights) {
        return undefined;
      }

      const symbolHeight =
        reelHeights[columnIndex] !== undefined ? reelHeights[columnIndex] : 4;
      const clampedHeight = Math.max(2, Math.min(8, symbolHeight));
      const heightStateName = "Height" + clampedHeight;

      if (symbolContent.animationStates[heightStateName]) {
        return heightStateName;
      }

      return undefined;
    }
  }
}