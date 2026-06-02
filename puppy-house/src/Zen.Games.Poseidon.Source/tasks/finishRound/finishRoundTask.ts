module Game {
  export class FinishRoundTask extends Zen.Slots
    .BaseFinishRoundTask<FinishRoundTaskConfig> {
    protected _roundContext: FinishRoundContext;

    public constructor(config: FinishRoundTaskConfig) {
      super(config);
    }

    public start(onComplete: Zen.BaseTaskCompleteCallback): void {
      this.clear();

      this._roundContext = new FinishRoundContext(this._config);

      // Prepare task sequence
      this.prepareInitialSetup();
      this.prepareCascadeProcessing();
      this.preparePostCascadeHandling();
      this.finishTask(onComplete);

      this.execute();
    }

    private prepareInitialSetup(): void {
      // Clear any previous win presentation interruptions
      this.add(
        new Zen.SetDataAction<boolean>(
          Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT,
          undefined
        )
      );

      // Anticipation setup (e.g. animation, pre-win cues)
      this.add(new AnticipationSetupActionBuilder(this._roundContext));

      // Wait until all spin stop conditions are met before proceeding.
      // In some edge cases (e.g. server-driven state transitions without a physical spin),
      // SPIN_INFO may be undefined, so fall back to a default SpinInformation container.
      let spinInfo: Zen.Slots.SpinInformation =
        Zen.DataManager.getValue<Zen.Slots.SpinInformation>(
          Zen.Slots.GameData.SPIN_INFO
        );
      if (spinInfo === undefined) {
        spinInfo = new Zen.Slots.SpinInformation();
        Zen.DataManager.setValue(Zen.Slots.GameData.SPIN_INFO, spinInfo);
      }
      this.add(
        new Zen.Console.WaitForSpinStopConditionsAction(
          this.getSpinPadding(),
          spinInfo
        )
      );

      // Set target symbols on reels before stopping them
      // Use SetReelTargetsWithUltimateMaxwaysCheckAction to check for ultimate maxways
      this.add(
        new SetReelTargetsWithUltimateMaxwaysCheckAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          GameUtilities.getMainReelSymbols("initialState")
        )
      );

      // Stop the spinning reels based on spin result
      this.add(
        new StopSpinningReelsAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          this._roundContext.spinResult
        )
      );

      // Notify that spin stop logic has completed
      this.add(new Zen.Slots.SendSpinStopAction());

      // Reset spin activation method state
      this.add(
        new Zen.SetDataAction(
          Zen.Console.ConsoleOptions.SPIN_ACTIVATION_METHOD,
          undefined
        )
      );

      // Flag jackpot tokens for future collection
      //this.add(new FlagTokensForCollectionAction());

      // Reset total win amount before presentation
      this.add(
        new Zen.SetDataAction<number>(
          Zen.Slots.WinPresentationData.WIN_AMOUNT_SHOWN,
          0
        )
      );

      // Dispatch message to indicate win presentation is starting
      this.add(
        new Zen.MessagePostAction(
          Zen.Slots.ReelMessage.WIN_PRESENTATION_START,
          this._roundContext.spinResult
        )
      );

      // Notify system that reels have fully stopped
      this.add(
        new Zen.MessagePostAction(
          General.Notifications.ON_REEL_SPIN_STOPPED,
          undefined,
          true
        )
      );
    }

    private prepareCascadeProcessing(): void {
      const cascades = this._roundContext.spinResult.cascades;

      let finalActualCascadeIndex: number;

      // Determine the final cascade index to properly handle animations
      if (cascades) {
        for (let index = 0; index < cascades.length; ++index) {
          const cascadeResult = cascades[index];
          if (this.isValidCascade(cascadeResult)) {
            finalActualCascadeIndex = index;
          }
        }

        // Process each cascade individually
        for (let index = 0; index < cascades.length; ++index) {
          const cascadeResult = cascades[index];
          if (this.isValidCascade(cascadeResult)) {
            const isFinal = index === finalActualCascadeIndex;
            this.add(
              new ProcessCascadeActionBuilder(
                this._actions,
                cascadeResult,
                index,
                isFinal
              )
            );
          }
        }
      }

      // If no valid cascade found, ensure total win is zeroed before free spins
      if (finalActualCascadeIndex === undefined) {
        const totalWinAmount =
          this._roundContext.spinResult.totalWinAmount ?? 0;
        if (totalWinAmount > 0) {
          this.add(
            new Zen.MessagePostAction(
              Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT,
              {
                text: Zen.CurrencyManager.formatWinDisplay(
                  totalWinAmount,
                  false
                ),
                value: totalWinAmount,
              }
            )
          );
        }
      }
    }

    private preparePostCascadeHandling(): void {
      // Check if retrigger logic needs to be applied in free spins mode
      const freeSpinsAdded = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_ADDED
      );

      const isFreeSpinMode =
        this._roundContext.gameState === GameStates.FREE_SPINS ||
        this._roundContext.gameState === GameStates.BONUS_STARTED_FREE_SPINS ||
        this._roundContext.gameState === GameStates.SUPER_FREE_SPINS ||
        this._roundContext.gameState === GameStates.MAX_FREE_SPINS;

      if (isFreeSpinMode && freeSpinsAdded > 0) {
        this.add(new RetriggerAction(freeSpinsAdded));
      }

      // Reset symbols to idle animations
      this.add(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );

      // Process win presentation UI
      this.processWinPresentation(
        this._roundContext.gameState,
        this._roundContext.spinResult
      );

      // Notify that win presentation has ended
      this.add(
        new Zen.MessagePostAction(
          Zen.Slots.ReelMessage.WIN_PRESENTATION_END,
          this._roundContext.spinResult.totalWinAmount
        )
      );

      // Run any post-win-presentation logic if defined for current game state
      const postWinBuilder =
        ActionBuilders.POST_WIN_PRESENTATION[this._roundContext.gameState];
      if (postWinBuilder !== undefined) {
        this.add(new postWinBuilder(this._roundContext));
      }

      // Evaluate jackpot status after the round
      //this.add(new EvaluateJackpotActionBuilder(this._actions));

      // Wait for jackpot completion message
      // this.add(
      //   new Zen.MessageListenAction(
      //     Zen.Slots.Jackpot.JackpotMessages.JACKPOT_COMPLETED
      //   )
      // );

      // Finalize console state and spin logic
      this.add(new UpdateConsoleStateAction());

      const finishBuilder =
        ActionBuilders.FINISH_ROUND[this._roundContext.gameState];
      if (finishBuilder !== undefined) {
        this.add(new finishBuilder(this._roundContext));
      }
    }

    private finishTask(onComplete: Zen.BaseTaskCompleteCallback): void {
      this.add(new Zen.TaskCompleteAction(onComplete, this));
    }

    protected processWinPresentation(
      gameState: string,
      spinResult: Zen.Slots.ISpinResult
    ): void {
      // Skip setting win amount on console UI for FREE_SPINS_CHOICE_STARTED
      // The win presentation will be handled during the transition
      if (gameState !== GameStates.FREE_SPINS_CHOICE_STARTED) {
        const winAmount = spinResult.winAmount ?? 0;

        // Determine if countup is expected to run (same rule as winCountupWinPresentationDriver.doCountupCondition):
        // do countup if CURRENT_FEATURE != BASE_GAME OR winMultiple >= 1x bet.
        const betSize = Zen.DataManager.getValue<number>(Zen.Slots.BetData.BET_SIZE) ?? 0;
        const winMultiple = betSize > 0 ? winAmount / betSize : 0;
        const currentFeature = Zen.DataManager.getValue<string>(
          Game.General.Data.CURRENT_FEATURE
        );
        const shouldDoCountup =
          currentFeature !== Game.GameFeature.BASE_GAME || winMultiple >= 1;

        // For small/no-countup wins, set console win immediately after spin;
        // for countup wins, let BaseWinPresentationContainer.doCountUpComplete handle console update.
        if (!shouldDoCountup) {
          this.add(
            new Zen.MessagePostAction(
              Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT,
              { text: winAmount },
              true
            )
          );
        }

        // If there's no win, skip count-up and notify directly
        if (winAmount === 0) {
          this.add(
            new Zen.MessagePostAction(
              Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE,
              undefined,
              true
            )
          );
        }
      }

      // Clear win UI if base game and offer is over
      if (gameState === GameStates.BASE_GAME) {
        const currentFreeGameOffer =
          Zen.Slots.FreeGamesUtilities.getCurrentOffer();
        if (
          Zen.Utilities.exists(currentFreeGameOffer) &&
          currentFreeGameOffer.gamesRemaining === 0
        ) {
          this.add(
            new Zen.MessagePostAction(
              WinPresentation.Operations.DO_CLEAR_PRESENTATION,
              undefined,
              true
            )
          );
        }
      }
    }

    private getSpinPadding(): number {
      const doQuickSpinOrQuickStop = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.DO_QUICK_STOP_OR_QUICK_SPIN
      );
      const doTurboSpin = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.DO_TURBO_SPIN
      );
      const valueKey: keyof IGameTimings = doTurboSpin
        ? "turboSpinTimePadding"
        : doQuickSpinOrQuickStop
        ? "quickSpinTimePadding"
        : "spinTimePadding";
      return GameDataContainer.timings[valueKey];
    }

    private isValidCascade(cascadeResult: Zen.Slots.ICascadeResult): boolean {
      return Zen.Utilities.exists(cascadeResult.addedSymbols);
    }

    /**
     * Finds the maximum multiplier value from win sequences in the spin result.
     * Checks both main win sequences and cascade win sequences.
     * @param spinResult The spin result to check
     * @returns The maximum multiplier value found, or 0 if none found
     */
    private findMaxMultiplier(spinResult: Zen.Slots.ISpinResult): number {
      let maxMultiplier = 0;

      // Check main win sequences
      if (spinResult.winSequences?.sequences) {
        for (const sequence of spinResult.winSequences.sequences) {
          if (sequence.multipliers && sequence.multipliers.length > 0) {
            const sequenceMax = Math.max(...sequence.multipliers);
            if (sequenceMax > maxMultiplier) {
              maxMultiplier = sequenceMax;
            }
          }
        }
      }

      // Check trigger sequences
      if (spinResult.triggerSequences?.sequences) {
        for (const sequence of spinResult.triggerSequences.sequences) {
          if (sequence.multipliers && sequence.multipliers.length > 0) {
            const sequenceMax = Math.max(...sequence.multipliers);
            if (sequenceMax > maxMultiplier) {
              maxMultiplier = sequenceMax;
            }
          }
        }
      }

      // Check cascade win sequences
      if (spinResult.cascades) {
        for (const cascade of spinResult.cascades) {
          if (cascade.winSequences?.sequences) {
            for (const sequence of cascade.winSequences.sequences) {
              if (sequence.multipliers && sequence.multipliers.length > 0) {
                const sequenceMax = Math.max(...sequence.multipliers);
                if (sequenceMax > maxMultiplier) {
                  maxMultiplier = sequenceMax;
                }
              }
            }
          }
          if (cascade.triggerSequences?.sequences) {
            for (const sequence of cascade.triggerSequences.sequences) {
              if (sequence.multipliers && sequence.multipliers.length > 0) {
                const sequenceMax = Math.max(...sequence.multipliers);
                if (sequenceMax > maxMultiplier) {
                  maxMultiplier = sequenceMax;
                }
              }
            }
          }
        }
      }

      return maxMultiplier;
    }
  }
}
