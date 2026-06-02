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

      // Wait until all spin stop conditions are met before proceeding
      this.add(
        new Zen.Console.WaitForSpinStopConditionsAction(
          this.getSpinPadding(),
          Zen.DataManager.getValue<Zen.Slots.SpinInformation>(
            Zen.Slots.GameData.SPIN_INFO
          )
        )
      );

      // Set target symbols on reels before stopping them
      this.add(
        new Zen.Slots.SetReelTargetsAction(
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
      this.add(new FlagTokensForCollectionAction());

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
        this.add(
          new Zen.MessagePostAction(
            Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT,
            {
              text: Zen.CurrencyManager.formatWinDisplay(
                this._roundContext.spinResult.totalWinAmount,
                false
              ),
              value: this._roundContext.spinResult.totalWinAmount,
            }
          )
        );
      }
    }

    private preparePostCascadeHandling(): void {
      // Check if retrigger logic needs to be applied in free spins mode
      const freeSpinsAdded = Zen.DataManager.getValue<number>(
        Zen.Slots.SlotData.FREE_SPINS_ADDED
      );

      const isFreeSpinMode =
        this._roundContext.gameState === GameStates.FREE_SPINS ||
        this._roundContext.gameState === GameStates.BONUS_STARTED_FREE_SPINS;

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
      this.add(new EvaluateJackpotActionBuilder(this._actions));

      // Wait for jackpot completion message
      this.add(
        new Zen.MessageListenAction(
          Zen.Slots.Jackpot.JackpotMessages.JACKPOT_COMPLETED
        )
      );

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
      // Set win amount on console UI
      this.add(
        new Zen.MessagePostAction(
          Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT,
          { text: spinResult.winAmount },
          true
        )
      );

      // If there's no win, skip count-up and notify directly
      if (spinResult.winAmount === 0) {
        this.add(
          new Zen.MessagePostAction(
            Game.WinPresentation.Notifications.ON_COUNT_UP_COMPLETE,
            undefined,
            true
          )
        );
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
  }
}
