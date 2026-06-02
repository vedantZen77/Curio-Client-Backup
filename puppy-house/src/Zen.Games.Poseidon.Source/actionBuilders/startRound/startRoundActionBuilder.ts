module Game {
  /**
   * Builds out the actions that handle starting a new game round.
   * If the build conditions don't pass, then spin abort actions run instead.
   */
  export class StartRoundActionBuilder extends Zen.BaseActionBuilder {
    /**
     * The info describing the data state for the round we're starting.
     */
    protected _roundContext: StartRoundContext;

    /**
     * Stands up a new StartRoundActionBuilder.
     * @param roundContext The info object describing the data state for the round we're starting.
     */
    public constructor(roundContext: StartRoundContext) {
      super();
      this._roundContext = roundContext;

      // The start round builder requires that there aren't invalid spin conditions.
      this.addBuildConditions(
        new Zen.DataKeyEvaluator(
          Zen.Slots.GameData.INVALID_SPIN_CONDITIONS,
          false
        )
      );
    }

    /**
     * The actions to take when this action builder's conditions evaluate to true.
     *
     * This builder requires that there are no invalid spin conditions to pass and will start a new game round
     * when those conditions are met.
     */
    protected buildOnConditionsPass(): void {
      const dataConfig = Zen.DataManager.getValue<GameDataConfig>(
        General.Data.DATA_CONFIG
      );

      // Guard: block starting a free spin while the Free Spins Option Menu is active
      if (
        Zen.ArrayUtilities.contains(
          GameDataContainer.FREE_SPINS_START_ROUND_STATES,
          this._roundContext.gameState
        ) &&
        Zen.DataManager.getValue<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE
        ) === true
      ) {
        return;
      }
      // Update autoplay counter before the spin starts.
      this.put(
        new Zen.Slots.AutoPlayUpdateAction(
          [
            GameStates.BASE_GAME,
            GameStates.BONUS_COMPLETE_BASE_GAME,
            GameStates.FREE_SPINS_COMPLETE,
            GameStates.SUPER_FREE_SPINS_COMPLETE,
            GameStates.MAX_FREE_SPINS_COMPLETE,
            GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
          ],
          false
        )
      );

      // Clear round state.
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.RESET_ROUND_STATE,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.SymbolMatrixInputs.RESET,
          undefined,
          true
        )
      );

      // Reset symbols data state
      this.put(
        new Zen.MessagePostAction(Zen.Slots.SymbolMessages.RESET_DATA_STATE)
      );

      // Set the active reel sets
      this.put(
        new Zen.Slots.SetActiveReelSetAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          dataConfig.reelSetOverrides.getValue() ??
            this._roundContext.spinResult.reelState.nextReelSet
        )
      );

      // Turn off the ability to discard free games offers.
      this.put(
        new Zen.MessagePostAction(Zen.Slots.FreeGamesMessage.RUBBISH_HIDE)
      );

      // Stop autoplay if starting the last spin of the active free game offer
      this.put(new StopAutoplayOnLastFreeGameAction());

      // Send request - Use BaseGameSendServerRequestActionBuilder for feature buy support
      const featureBuyIndex = Zen.DataManager.getValue<number>(
        Game.General.Data.SELECTED_FEATURE_BUY_OPTION
      );
      // console.log("[DEBUG] StartRoundActionBuilder - featureBuyIndex:", featureBuyIndex);
      // console.log("[DEBUG] StartRoundActionBuilder - gameState:", this._roundContext.gameState);

      if (featureBuyIndex !== undefined) {
        // console.log("[DEBUG] Using BaseGameSendServerRequestActionBuilder for feature buy");
        // Feature buy request - use BaseGameSendServerRequestActionBuilder
        this.put(
          new BaseGameSendServerRequestActionBuilder(this._roundContext)
        );
      } else {
        // console.log("[DEBUG] Using normal spin request");
        // Normal spin request
        let packetAction: Zen.ServerRequestAction;
        switch (this._roundContext.gameState) {
          case GameStates.BASE_GAME:
          case GameStates.BONUS_COMPLETE_BASE_GAME:
          case GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME:
          case GameStates.FREE_SPINS_COMPLETE:
          case GameStates.FREE_SPINS_CHOICE:
          case GameStates.SUPER_FREE_SPINS_COMPLETE:
          case GameStates.MAX_FREE_SPINS_COMPLETE:
            packetAction = new Zen.ServerRequestAction(
              Zen.Slots.Messages.REQUEST_SPIN
            );
            break;
          case GameStates.FREE_SPINS_CHOICE_STARTED:
          case GameStates.FREE_SPINS_STARTED:
          case GameStates.FREE_SPINS:
          case GameStates.BONUS_COMPLETE_FREE_SPINS:
          case GameStates.SUPER_FREE_SPINS_STARTED:
          case GameStates.SUPER_FREE_SPINS:
          case GameStates.MAX_FREE_SPINS_STARTED:
          case GameStates.MAX_FREE_SPINS:
            packetAction = new Zen.ServerRequestAction(
              Zen.Slots.Messages.REQUEST_FREE_SPIN
            );
            // console.log("[START ROUND LOG] Sending REQUEST_FREE_SPIN");
            break;
          default:
            // NOTE: If there is no valid state here, nothing should be done. Return out.
            // console.log(
            //   "[START ROUND LOG] ⚠️ No request action for game state:",
            //   this._roundContext.gameState
            // );
            zenDiagnostics.debug(
              "No startRound action queue will be set up for game state:" +
                this._roundContext.gameState
            );
            return;
        }
        this.put(packetAction);
      }

      // Set spin start timestamp
      this.put(
        new Zen.SetDataAction(
          Zen.Slots.SymbolsData.SPIN_START_TIMESTAMP,
          Zen.TimeUtilities.currentTime
        )
      );

      // Disable console controls
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS,
          undefined,
          true
        )
      );

      // SPIN BUTTON: The spin button should animate into a spinning state unless in the middle of autoplay
      // This action must happen directly before Zen.Slots.AutoPlayUpdateAction
      if (
        Zen.ArrayUtilities.contains(
          GameDataContainer.FREE_SPINS_START_ROUND_STATES,
          this._roundContext.gameState
        )
      ) {
        // SPIN BUTTON: Always vanish regardless of quick stop settings on a free spin
        this.put(
          new Zen.Console.SpinButtonChangeStateAction(
            Zen.Console.SpinButtonStates.STATE_HIDDEN
          )
        );
      } else {
        // SPIN BUTTON: Standard disable if no quick stop, show stop if quick stop is possible
        this.put(new Zen.Console.SpinButtonNowSpinningAction());
      }

      // Update autoplay counter after the spin starts.
      this.put(
        new Zen.Slots.AutoPlayUpdateAction(
          [
            GameStates.BASE_GAME,
            GameStates.BONUS_COMPLETE_BASE_GAME,
            GameStates.FREE_SPINS_COMPLETE,
            GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
          ],
          true
        )
      );

      // Decrement balance by bet if (1) not in free games and (2) not in a feature.
      if (
        this._roundContext.offerId === undefined &&
        this._roundContext.isNewBetState
      ) {
        const featureBuyIndex = Zen.DataManager.getValue<number>(
          Game.General.Data.SELECTED_FEATURE_BUY_OPTION
        );
        let balanceAdjustment: number;

        if (featureBuyIndex !== undefined) {
          // Feature buy - use the full feature buy cost
          balanceAdjustment =
            -Game.GameUtilities.getFeatureBuyCost(featureBuyIndex);
        } else {
          // Normal spin - use the normal bet size
          balanceAdjustment = -this._roundContext.betSize;
        }

        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.FinancialMessage.ADJUST_BALANCE,
            balanceAdjustment,
            true
          )
        );
      } else {
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.FinancialMessage.ADJUST_BALANCE,
            0,
            true
          )
        );
      }

      // Notify the client adapter that the game round has started.
      if (this._roundContext.isNewBetState) {
        this.put(
          new Zen.MessagePostAction(
            Zen.ClientServiceMessage.GAMEPLAY_START,
            undefined,
            true
          )
        );
        this.put(
          new Zen.MessagePostAction(
            Countup.Operations.DO_CLEAR_WIN_AMOUNT,
            undefined,
            true
          )
        );

        // If autoplay is what made this spin, send out a notification for telemetry.
        // NOTE: This check should happen before the action queue actually starts because we want to know if it was
        // true when the startNewRound was called, NOT if it is currently active when the action runs.
        if (this._roundContext.autoPlayActive) {
          this.put(
            new Zen.MessagePostAction(
              Zen.AnalyticsMessages.ANALYTICS_SPIN_ORIGIN_AUTOPLAY,
              undefined,
              true
            )
          );
        }
      }

      // Send spin start messages and analytics.
      this.put(new SendSpinStartAction());

      // Update free spins meter, decrementing in advance for the upcoming spin.
      this.put(new SetFreeSpinsSpinCountMeterAction(true));

      // Update running win values and console text.
      Zen.DataManager.setValue(Zen.Slots.WinPresentationData.RUNNING_WIN, 0);
      switch (this._roundContext.gameState) {
        case GameStates.FREE_SPINS:
        case GameStates.FREE_SPINS_STARTED:
        case GameStates.BONUS_COMPLETE_FREE_SPINS:
        case GameStates.SUPER_FREE_SPINS:
        case GameStates.SUPER_FREE_SPINS_STARTED:
        case GameStates.MAX_FREE_SPINS:
        case GameStates.MAX_FREE_SPINS_STARTED:
          Zen.DataManager.setValue(
            Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN,
            this._roundContext.spinResult.totalWinAmount
          );
          break;
        default:
          Zen.DataManager.setValue(
            Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN,
            0
          );
          break;
      }

      // -----UPDATE FINANCIALS-----

      // Clear out the console win value.
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT,
          { text: 0, delay: 0.0 }
        )
      );

      this.put(
        new Zen.Slots.FreeGamesUpdateConsoleAction(
          this._roundContext.isNewBetState
        )
      );
      this.put(new UpdateConsoleStateAction());

      // -----START SPINNING-----

      // Physically start the spin and send a message indicating such.
      this.put(new StartSpinningReelsAction());
      this.put(
        new Zen.MessagePostAction(
          General.Notifications.ON_REEL_SPIN_STARTED,
          undefined,
          true
        )
      );

      // Spin sounds should only play on natural spins or on the first autoplay spin.
      if (!this._roundContext.autoPlayActive) {
        this.put(
          new Zen.MessagePostAction(General.Operations.DO_PLAY_SPIN_SOUNDS)
        );
      }

      // Wait for conditions to be met before beginning round completion.
      this.put(new Zen.Slots.WaitForFinishRoundConditionsAction());

      // Notify spin timings that the packet has been received and we're ready to stop.
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.SpinMessage.SPIN_TIMER,
          Zen.Console.SpinTiming.TIME_READY,
          true
        )
      );

      // Finish the round!
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.Messages.GAME_FINISH_ROUND,
          undefined,
          false
        )
      );
    }

    /**
     * The actions to take when this action builder's conditions evaluate to false.
     *
     * This builder requires that there are no invalid spin conditions to pass and will handle the invalid spin
     * conditions case and reset some bits of the round state when there are invalid spin conditions.
     */
    protected buildOnConditionsFail(): void {
      this.put(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );
    }
  }
}
