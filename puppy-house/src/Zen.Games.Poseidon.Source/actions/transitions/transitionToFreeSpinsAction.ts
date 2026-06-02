module Game {
  /**
   * Behavior that manages the transition to free spins
   */
  export class TransitionToFreeSpinsAction extends Zen.BaseAction {
    /**
     * MESSAGES
     *
     * TransitionToFreeSpins_FadeIn - Start the transition sequence
     *
     * TransitionToFreeSpins_FadeOut - Fade out the transition
     */

    private _actions: Zen.IActionQueue;
    private _freeSpinCount: number;
    private _initialDelay: number;
    private _isRefresh: boolean;
    private _winAmount: number;
    private _fromPickBonus: boolean;
    private _waitForTransitionComplete: boolean;

    /**
     * Creates a new instance of this action
     * @param freeSpinCount The number of free spins for this bonus round
     * @param initialDelay the initial delay of the transition. Only applies if assets are loaded.
     * @param isRefresh Whether this transition is coming from a game refresh
     * @param winAmount The pre-existing win amount on entering the feature
     */
    public constructor(
      freeSpinCount: number,
      initialDelay: number,
      isRefresh: boolean,
      winAmount: number,
      fromPickBonus: boolean,
      waitForTransitionComplete: boolean = true
    ) {
      super();

      this._actions = new Zen.ActionQueue("TransitionToFreeSpins");

      /* DEBUG_START */
      this._actions.attachLogger(new Zen.ActionLogger(this._actions));
      /* DEBUG_END */

      this._freeSpinCount = freeSpinCount;
      this._initialDelay = initialDelay;
      this._isRefresh = isRefresh;
      this._winAmount = winAmount;
      this._fromPickBonus = fromPickBonus;
      this._waitForTransitionComplete = waitForTransitionComplete;
    }

    /**
     * Cleans up references held by this action.
     */
    public destroy(): void {
      super.destroy();
      if (this._actions !== undefined) {
        this._actions.clear();
        this._actions.destroy();
        this._actions = undefined;
      }
    }

    /**
     * Executes this action.
     */
    public execute(): void {
      // Disable game playability and hide console while the transition plays.
      this._actions.add(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, false)
      );
      this._actions.add(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );

      this._freeSpinCount = this.resolveFreeSpinsAwarded();

      this._actions.add(
        new Zen.MessagePostAction(
          FreeSpin.Operations.DO_SET_SPINS_AWARDED,
          { text: String(this._freeSpinCount) },
          true
        )
      );

      // Persist so late-created intro UI can re-emit after assets load
      Zen.DataManager.setValue("Game.FreeSpins.Intro.Count", this._freeSpinCount);

      // Also post a summary-friendly text string for the Free Spins summary modal (e.g. "12").
      this._actions.add(
        new Zen.MessagePostAction(
          FreeSpin.Operations.DO_SET_SPINS_SUMMARY_TEXT,
          { text: `${this._freeSpinCount}` },
          true
        )
      );

      this._actions.add(new SetFreeSpinsSpinCountMeterAction());
      this._actions.add(new UpdateMultiplierAction());

      const gameState: GameStates = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      if (!this._isRefresh) {
        if (!this._fromPickBonus) {
          this._actions.add(
            new Zen.MessagePostAction(
              Zen.Slots.GameplayMessage.FEATURE_STARTED,
              GameFeature.FREE_SPINS
            )
          );
        }

         // Trigger music layers after the transition completes so the FS music does not
        // overlap the transition SFX (freeSpinsTransitionIn).
        this._actions.add(
          new Zen.MessagePostAction(
            Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
            undefined,
            true
          )
        );

        this._actions.add(
          new Zen.MessagePostAction(
            Transition.Notifications.ON_PRESENT_TRIGGER_SYMBOLS
          )
        );
        this._actions.add(new PresentTriggerSequencesAction());

        // Set feature data before waiting for assets
        this._actions.add(
          new Zen.SetDataAction(
            General.Data.CURRENT_FEATURE,
            GameFeature.FREE_SPINS
          )
        );

        const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig(
          gameState as string
        );
        const assetSets = Zen.LevelManager.getRequiredAssetsFromState(
          stateLevelInfo,
          true
        );
        
        // Wait for assets to load BEFORE starting transition animation
        // This ensures the flame transition animation can play properly
        // Daisy wheel will show automatically during asset loading
        this._actions.add(
          new Zen.Slots.StartFeatureTransitionAction(assetSets)
        );

        // Post the transition message AFTER assets are loaded
        // This ensures the transition animation (flame effect) can play properly
        this._actions.add(
          new Zen.CallbackAction(() => {
            // Hide the free spins option menu right before the transition starts
            // This ensures smooth transition without a gap where the screen is empty
            Zen.Message.postPriority(
              "Game.FreeSpinsOptionMenu.Operations.HIDE",
              undefined,
              true
            );
            Zen.Message.postPriority("HIDE_FREE_SPINS_OPTION_MENU", undefined, true);
            
            // console.log(
            //   "[TRANSITION TO FREE SPINS LOG] Posting DO_TRANSITION_TO_FREE_SPINS (after assets loaded)"
            // );
            Zen.Message.postPriority(
              Transition.Operations.DO_TRANSITION_TO_FREE_SPINS
            );
            
            // Check game state and post the appropriate notification message to set the correct background skin
            // This must be posted AFTER DO_TRANSITION_TO_FREE_SPINS so it overrides the default background
            // Use the gameState variable captured from earlier in the function to ensure we have the correct state
            if (gameState === GameStates.SUPER_FREE_SPINS_STARTED) {
              Zen.Message.postPriority(
                General.Notifications.ON_SUPER_FREE_SPINS_STARTED
              );
            } else if (gameState === GameStates.MAX_FREE_SPINS_STARTED) {
              Zen.Message.postPriority(
                General.Notifications.ON_MAX_FREE_SPINS_STARTED
              );
            }
          })
        );

        // If defined, wait before the transition actually starts.
        if (this._initialDelay !== undefined) {
          this._actions.add(
            new Zen.TimerSecondsAction(
              "BaseToFS_InitialDelay",
              this._initialDelay
            )
          );
        }

        // Post DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS after assets are loaded
        // (StartFeatureTransitionAction includes DaisyWheelAction which waits for assets)
        // Only post for non-refresh scenarios and when in "started" states (before first spin)
        if (!this._isRefresh) {
          const isStartState =
            gameState === GameStates.FREE_SPINS_STARTED ||
            gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
            gameState === GameStates.MAX_FREE_SPINS_STARTED;
          
          if (isStartState) {
            this._actions.add(
              new Zen.MessagePostAction(
                "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
                undefined,
                true
              )
            );
          }
        }

        // The transition to free spins has completed.
        if (this._waitForTransitionComplete) {
          this._actions.add(
            new Zen.MessageListenAction(
              Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_COMPLETED
            )
          );
        }


        // Show the win amount when entering into free spins.
        this._actions.add(
          new Zen.MessagePostAction(
            Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT,
            {
              text: Zen.CurrencyManager.formatWinDisplay(
                this._winAmount,
                false
              ),
              value: this._winAmount,
            },
            true
          )
        );

        // Performs all common updates to the console and free games when transitioning to FS.
        this._actions.add(
          new Zen.Slots.CompleteTransitionFromFeatureAction(true)
        );

        if (this._fromPickBonus) {
          this._actions.add(
            new Zen.MessagePostAction(
              Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
              GameFeature.PICK_BONUS
            )
          );
        }
      } else {
        // Show the win amount when refreshing into free spins.
        this._actions.add(
          new Zen.MessagePostAction(
            Zen.Slots.FinancialMessage.SET_FREE_SPINS_TOTAL_WIN_TEXT,
            {
              text: Zen.CurrencyManager.formatWinDisplay(
                this._winAmount,
                false
              ),
              value: this._winAmount,
            },
            true
          )
        );

        // Show the transition but in its final state, without intro.
        this._actions.add(
          new Zen.SetDataAction(
            General.Data.CURRENT_FEATURE,
            GameFeature.FREE_SPINS
          )
        );
        const gameState = Zen.DataManager.getValue<string>(
          Zen.Slots.GameServiceData.GAME_STATE
        );
        const refreshOperations =
          GameUtilities.resolveFreeSpinRefreshOperations(gameState);
        for (const operation of refreshOperations) {
          this._actions.add(
            new Zen.MessagePostAction(operation, undefined, true)
          );
        }
      }

      // Update the jackpot level.
      this._actions.add(
        new Zen.MessagePostAction(
          Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL,
          undefined,
          true
        )
      );

      // Ensure the spin button is in the right state.
      this._actions.add(
        new Zen.Console.SpinButtonReadyForInputAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );

      // Align with refresh behavior: ensure keyboard spin toggles are restored when entering free spins.
      // Without this, SPACE_TO_SPIN can remain disabled after intro/transition flows until a page refresh.
      this._actions.add(
        new Zen.CallbackAction(() => {
          const spaceToSpinAvailable = Zen.DataManager.getValue<boolean>(
            Zen.Console.ConsoleOptions.SPACE_TO_SPIN_AVAILABLE
          );
          if (spaceToSpinAvailable) {
            const currentSpaceToSpin = Zen.DataManager.getValue<boolean>(
              Zen.Slots.SystemSettingData.SPACE_TO_SPIN
            );
            if (!currentSpaceToSpin) {
              Zen.DataManager.setValue(
                Zen.Slots.SystemSettingData.SPACE_TO_SPIN,
                true
              );
              Zen.Message.postPriority(
                Zen.Slots.SettingsMessage.SPACE_TO_SPIN_ENABLED
              );
            }

            const currentEnterToSpin = Zen.DataManager.getValue<boolean>(
              Zen.Slots.SystemSettingData.ENTER_TO_SPIN
            );
            if (!currentEnterToSpin) {
              Zen.DataManager.setValue(
                Zen.Slots.SystemSettingData.ENTER_TO_SPIN,
                true
              );
              Zen.Message.postPriority(
                Zen.Slots.SettingsMessage.ENTER_TO_SPIN_ENABLED
              );
            }
          }
        })
      );

      // Force an attract once the level has loaded.
      if (!this._isRefresh) {
        this._actions.add(
          new Zen.TimerSecondsAction(
            "delayBeforeForcingSpinButtonAttract",
            0.5,
            () => {
              Zen.Message.postPriority(
                Zen.Console.SpinButtonMessages
                  .ATTRACT_CONTROL_FREESPIN_READY_TO_SPIN,
                { elapsedTime: 14.9 }
              );
            }
          )
        );
      }

      // Enable game playability.
      this._actions.add(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, true)
      );

      // Have to callback to complete in order to detect when the internal queue ends.
      this._actions.add(new Zen.CallbackAction(this.complete.bind(this)));

      this._actions.execute();
    }

    /**
     * Skips this action. Does not trigger `complete` of this action.
     */
    public skip(): void {
      this._actions.skip();
      super.skip();
    }

    private resolveFreeSpinsAwarded(): number {
      const resolved = this.getFreeSpinsMetric("freeSpinsAwarded");
      return resolved !== undefined ? resolved : 0;
    }

    private getFreeSpinsMetric(
      metric: "freeSpinsAwarded" | "freeSpinsRemaining"
    ): number | undefined {
      let value: number | undefined;

      switch (metric) {
        case "freeSpinsAwarded":
          value = this.toNumber(
            Zen.DataManager.getValue<number>(
              Zen.Slots.SlotData.FREE_SPINS_AWARDED,
              "FreeSpins"
            )
          );
          break;
        case "freeSpinsRemaining":
          value = this.toNumber(
            Zen.DataManager.getValue<number>(
              Zen.Slots.SlotData.FREE_SPINS_REMAINING,
              "FreeSpins"
            )
          );
          break;
      }

      if (value === undefined) {
        value = this.extractMetricFromSpinResult(metric);
      }

      return value;
    }

    private extractMetricFromSpinResult(
      metric: "freeSpinsAwarded" | "freeSpinsRemaining"
    ): number | undefined {
      const spinResult: any = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      if (!Zen.Utilities.exists(spinResult)) {
        return undefined;
      }

      const directValue = this.toNumber(spinResult[metric]);
      if (directValue !== undefined) {
        return directValue;
      }

      const stages = spinResult.stages;
      if (!Zen.Utilities.exists(stages)) {
        return undefined;
      }

      const stageCandidates: Array<string | undefined> = [
        spinResult.currentStage,
        spinResult.nextStage,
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
          const stageValue = this.toNumber(stage[metric]);
          if (stageValue !== undefined) {
            return stageValue;
          }
        }
      }

      return undefined;
    }

    private toNumber(value: any): number | undefined {
      if (!Zen.Utilities.exists(value)) {
        return undefined;
      }

      const numericValue = Number(value);
      return isNaN(numericValue) ? undefined : numericValue;
    }
  }
}
