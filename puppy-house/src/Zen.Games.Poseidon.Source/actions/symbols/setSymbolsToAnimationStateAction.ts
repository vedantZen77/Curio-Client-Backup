module Game {
  /**
   * Sets the animation state of all symbols to the provided animation state.
   */
  export class SetSymbolsToAnimationStateAction extends Zen.BaseAction {
    private _matrixName: string;
    private _animationState: string;

    /**
     * Creates a new SetSymbolsToAnimationStateAction instance.
     * @param matrixName The name of the symbol matrix to apply this action to.
     * @param animationState The name of the animation state to be set.
     */
    public constructor(matrixName: string, animationState: string) {
      super();
      this._matrixName = matrixName;
      this._animationState = animationState;

      /* DEBUG_START */
      this.debugParams = "animationState=" + this._animationState;
      /* DEBUG_END */
    }

    /**
     * Executes this action. This action will complete once all removed symbols are returned to the matrix.
     */
    public execute(): void {
      // If the symbols are currently removed from the matrix when this is called, the action
      // should wait until they are returned to continue in order to avoid animation state set failure.
      if (
        Zen.DataManager.getValue<boolean>(
          WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX,
        ) === true
      ) {
        this.subscribe(
          SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX,
          this.onSymbolsReturned.bind(this),
        );
      } else {
        this.doComplete();
      }
    }

    /**
     * Completes this action. Sets the animation state of all symbols in the symbol matrix.
     */
    private doComplete(): void {
      let matrix = Zen.Slots.SymbolMatrix.getInstance(this._matrixName);
      let totalSymbols = matrix.size.x * matrix.size.y;

      // Get the reel heights data to determine symbol heights
      const reelHeights = Zen.DataManager.getValue<number[]>(
        Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS,
      );

      // console.log("[SetSymbolsToAnimationState] Starting - Reel Heights:", reelHeights);

      // Post at most once per category per action execution to avoid spam if multiple matching symbols exist.
      const postedSummaryHeightByMessageCode: { [code: string]: boolean } = {};

      for (let i = 0; i < totalSymbols; ++i) {
        let cell = matrix.getCellAt(i);
        let symbol = cell.getSymbol();

        if (!symbol) {
          continue;
        }

        let stateToApply = this._animationState;
        // Calculate column index directly from vis area index
        // Vis area is organized as: index = (column * rows) + row
        // So: column = Math.floor(index / rows)
        const columnIndex = Math.floor(i / matrix.size.y);
        const symbolName = symbol.symbolName;

        // Handle "idle" state - check if symbol has height-based idle states (idle2-idle8)
        if (
          stateToApply === "idle" ||
          stateToApply === Zen.Slots.SymbolAnimationStates.IDLE
        ) {
          const symbolContent = symbol.symbolContent;

          // Check if symbol has summaryHeight states (only high symbols have these)
          // This distinguishes high symbols from low symbols
          let hasHeightStates = false;
          if (symbolContent && symbolContent.animationStates) {
            // Check for summaryHeight2 through summaryHeight8
            for (let height = 2; height <= 8; height++) {
              const heightStateName = "Height" + height;
              if (symbolContent.animationStates[heightStateName]) {
                hasHeightStates = true;
                break;
              }
            }
          }

          // Only apply height-specific idle states for high symbols (those with summaryHeight states)
          // IMPORTANT: Don't apply height-specific states if reels are currently spinning, as the new
          // spin result may have different reel heights causing UI breakage. Only apply when reels are stopped.
          const isReelSpinning =
            Zen.DataManager.getValue<boolean>(
              Zen.Slots.GameData.IS_SPINNING,
            ) === true;

          // Special handling for LevelUpCoin idle - always prefer summaryTurboHeight states (fast),
          // falling back to summaryHeight if turbo variants are not configured.
          if (
            symbolName === "LevelUpCoin" &&
            reelHeights &&
            !isReelSpinning &&
            symbolContent &&
            symbolContent.animationStates
          ) {
            const symbolHeight =
              reelHeights[columnIndex] !== undefined
                ? reelHeights[columnIndex]
                : 4;

            // Clamp height to valid range (2-8)
            const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

            // Check if turbo spin is active
            const isTurboSpin = Zen.DataManager.getValue<boolean>(
              Zen.Slots.GameData.DO_TURBO_SPIN,
            );

            // use summaryHeight for normal/quick spin, summaryTurboHeight for turbo spin
            if (isTurboSpin) {
              const turboStateName = "summaryTurboHeight" + clampedHeight;
              if (symbolContent.animationStates[turboStateName]) {
                stateToApply = turboStateName;
              } else {
                // Fall back to normal height state if turbo state doesn't exist
                stateToApply = "summaryHeight" + clampedHeight;
              }
            } else {
              // Normal or quick spin: use summaryHeight
              stateToApply = "summaryHeight" + clampedHeight;
            }

            // Always prefer summaryTurboHeight if available, otherwise use summaryHeight
            // const turboStateName = "summaryTurboHeight" + clampedHeight;
            // if (symbolContent.animationStates[turboStateName]) {
            //   stateToApply = turboStateName;
            // } else {
            //   stateToApply = "summaryHeight" + clampedHeight;
            // }
          } else if (
            (symbolName === "SuperScatter" ||
              symbolName === "Scatter" ||
              symbolName === "SuperScatterAB" ||
              symbolName === "ScatterAB") &&
            reelHeights &&
            !isReelSpinning &&
            symbolContent &&
            symbolContent.animationStates
          ) {
            // console.log("SuperScatter or Scatter or SuperScatterAB or ScatterAB from SetSymbolsToAnimationStateAction, symbolName: ", symbolName);
            const symbolHeight =
              reelHeights[columnIndex] !== undefined
                ? reelHeights[columnIndex]
                : 4;

            // Clamp height to valid range (2-8)
            const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

            // Check if a feature is being triggered by examining the spin result's nextStage
            const slotResult =
              Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
                Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS,
              );
              // console.log("Slot result - ", slotResult)

            const nextStage = slotResult.nextStage;
            // console.log("Next stage - ", nextStage)

            const isFeatureTriggered: boolean =
              nextStage !== undefined &&
              (nextStage === "FreeSpinsChoice" ||
                nextStage === "FreeSpins" ||
                nextStage === "SuperFreeSpins" ||
                nextStage === "MaxFreeSpins");

            // console.log("isFeatureTriggered - ", isFeatureTriggered);

            if (isFeatureTriggered) {
              // Feature is being triggered: use summaryHeight / summaryTurboHeight animations
              const isTurboSpin = Zen.DataManager.getValue<boolean>(
                Zen.Slots.GameData.DO_TURBO_SPIN,
              );

              if (isTurboSpin) {
                const turboStateName = "summaryTurboHeight" + clampedHeight;
                if (symbolContent.animationStates[turboStateName]) {
                  stateToApply = turboStateName;
                } else {
                  // Fall back to normal summaryHeight if turbo state doesn't exist
                  stateToApply = "summaryHeight" + clampedHeight;
                }
              } else {
                // Normal or quick spin: use summaryHeight
                stateToApply = "summaryHeight" + clampedHeight;
              }
            } else {
              // No feature trigger: use plain Height-based idle
              stateToApply = "Height" + clampedHeight;
            }
          } else if (hasHeightStates && reelHeights && !isReelSpinning) {
            const symbolHeight =
              reelHeights[columnIndex] !== undefined
                ? reelHeights[columnIndex]
                : 4;

            // Clamp height to valid range (2-8)
            const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

            // Use height-specific idle state (idle2 through idle8)
            const heightStateName = "Height" + clampedHeight;
            if (
              symbolContent &&
              symbolContent.animationStates &&
              symbolContent.animationStates[heightStateName]
            ) {
              // Use height-specific idle state instead of normal idle
              stateToApply = heightStateName;
              // console.log(
              //   "[SetSymbolsToAnimationState] IDLE - Symbol:",
              //   symbolName,
              //   "| Cell Index:",
              //   i,
              //   "| Column:",
              //   columnIndex,
              //   "| Reel Height:",
              //   symbolHeight,
              //   "| Applied State:",
              //   stateToApply,
              //   "| Is Height-Specific: true (using idle" + clampedHeight + ")"
              // );
            }
          }
        }

        // Handle "summary" state - check if symbol has height-based summary states (summaryHeight2-summaryHeight8)
        if (
          stateToApply === "summary" ||
          stateToApply === Zen.Slots.SymbolAnimationStates.SUMMARY
        ) {
          const symbolContent = symbol.symbolContent;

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
          const isReelSpinning =
            Zen.DataManager.getValue<boolean>(
              Zen.Slots.GameData.IS_SPINNING,
            ) === true;

          if (
            (hasSummaryHeightStates || hasSummaryTurboHeightStates) &&
            reelHeights &&
            !isReelSpinning
          ) {
            const symbolHeight =
              reelHeights[columnIndex] !== undefined
                ? reelHeights[columnIndex]
                : 4;

            // Clamp height to valid range (2-8)
            const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

            // Always try turbo height state first (fast), fall back to normal height state if it doesn't exist
            let heightStateName: string;
            if (hasSummaryTurboHeightStates) {
              const turboStateName = "summaryTurboHeight" + clampedHeight;
              // Check if turbo state actually exists in symbol's animation states
              if (
                symbolContent &&
                symbolContent.animationStates &&
                symbolContent.animationStates[turboStateName]
              ) {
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

        // Handle when stateToApply is already a summaryHeight[2-8] state - always prefer summaryTurboHeight if available
        const summaryHeightMatch = stateToApply.match(/^summaryHeight([2-8])$/);
        if (summaryHeightMatch) {
          const symbolContent = symbol.symbolContent;

          // If a turbo version exists, replace summaryHeight with summaryTurboHeight
          if (symbolContent && symbolContent.animationStates) {
            const height = summaryHeightMatch[1];
            const turboStateName = "summaryTurboHeight" + height;

            // Only replace if the turbo state exists for this symbol
            if (symbolContent.animationStates[turboStateName]) {
              stateToApply = turboStateName;
            }
          }
        }

        if (WinSequenceContext.requiresHeightAwareState(stateToApply)) {
          const overrideState = this.getHeightOverrideState(
            symbol,
            columnIndex,
            reelHeights,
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
          const currentGameState = Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE,
          );
          const isFreeSpinsFlowState =
            currentGameState === GameStates.FREE_SPINS_STARTED ||
            currentGameState === GameStates.FREE_SPINS ||
            currentGameState === GameStates.SUPER_FREE_SPINS_STARTED ||
            currentGameState === GameStates.SUPER_FREE_SPINS;

          if (resolvedSymbolName === "LevelUpCoin") {
            messageCode =
              "Config.Audio.Notifications.LEVEL_UP_COIN_TRAVEL_ANIMATION_STATE";
          } else if (
            !isFreeSpinsFlowState &&
            (symbolName === "SuperScatter" || symbolName === "SuperScatterAB")
          ) {
            messageCode =
              "Config.Audio.Notifications.SUPER_SCATTER_TRIGGER_SUMMARY_HEIGHT_ANIMATION_STATE";
          } else if (
            !isFreeSpinsFlowState &&
            (symbolName === "Scatter" || symbolName === "ScatterAB")
          ) {
            messageCode =
              "Config.Audio.Notifications.SCATTER_TRIGGER_SUMMARY_HEIGHT_ANIMATION_STATE";
          } else if (isWildOrSym0) {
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

          const isLevelUpCoinMessage =
            messageCode === "Config.Audio.Notifications.LEVEL_UP_COIN_TRAVEL_ANIMATION_STATE";
          if (
            messageCode &&
            (isLevelUpCoinMessage || postedSummaryHeightByMessageCode[messageCode] !== true)
          ) {
            if (!isLevelUpCoinMessage) {
              postedSummaryHeightByMessageCode[messageCode] = true;
            }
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
        const symbolContent = symbol.symbolContent;
        try {
          symbol.setAnimationState(stateToApply);
        } catch (error) {
          // Silently ignore errors - the animation system will handle missing states
        }
      }

      this.complete();
    }

    private getHeightOverrideState(
      symbol: Zen.Slots.IDisplaySymbol,
      columnIndex: number,
      reelHeights: number[],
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

    /**
     * Handler for a symbols returned to matrix message.
     * @param message The message received.
     */
    private onSymbolsReturned(message: Zen.IMessage): boolean {
      this.unsubscribe(SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX);
      this.doComplete();
      return true;
    }
  }
}
