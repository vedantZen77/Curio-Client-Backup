/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Behavior that manages the transition from BaseGame to FreeSpinsChoice (7 option menu).
   * This is a separate transition from the actual free spins transition.
   */
  export class TransitionToFreeSpinsChoiceAction extends Zen.BaseAction {
    private _actions: Zen.IActionQueue;
    private _freeSpinCount: number;
    private _initialDelay: number;
    private _isRefresh: boolean;
    private _winAmount: number;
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
      waitForTransitionComplete: boolean = true
    ) {
      super();

      this._actions = new Zen.ActionQueue("TransitionToFreeSpinsChoice");

      /* DEBUG_START */
      this._actions.attachLogger(new Zen.ActionLogger(this._actions));
      /* DEBUG_END */

      this._freeSpinCount = freeSpinCount;
      this._initialDelay = initialDelay;
      this._isRefresh = isRefresh;
      this._winAmount = winAmount;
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
      // Disable game playability and hide the console so the menu owns the UI.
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

      if (this._freeSpinCount === undefined) {
        this._freeSpinCount = Zen.DataManager.getValue<number>(
          Zen.Slots.SlotData.FREE_SPINS_AWARDED,
          "FreeSpins"
        );
      }

      // Note: We don't set free spins awarded count or spin count meter here
      // because the choice menu stage should only show the FreeSpinsOptionMenu itself,
      // not any free spins UI elements. The menu will handle displaying the options.
      // Only update multiplier if needed (but typically not shown during choice menu)
      // this._actions.add(new UpdateMultiplierAction());

      const gameState: GameStates = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      // console.log(
      //   "[TRANSITION TO FREE SPINS CHOICE LOG] ========================================"
      // );
      // console.log(
      //   "[TRANSITION TO FREE SPINS CHOICE LOG] Game State:",
      //   gameState
      // );
      // console.log(
      //   "[TRANSITION TO FREE SPINS CHOICE LOG] Transitioning from BaseGame to FreeSpinsChoice"
      // );
      // console.log(
      //   "[TRANSITION TO FREE SPINS CHOICE LOG] ========================================"
      // );

      if (!this._isRefresh) {
        this._actions.add(
          new Zen.MessagePostAction(
            Transition.Notifications.ON_PLAY_BONUS_TRIGGER_SOUND
          )
        );
        this._actions.add(
          new Zen.MessagePostAction(
            Transition.Notifications.ON_PRESENT_TRIGGER_SYMBOLS
          )
        );
        this._actions.add(new PresentTriggerSequencesAction());

        // Post the timeline message IMMEDIATELY so it can start even if StartFeatureTransitionAction blocks
        // The timeline behavior subscribes to this message and will start when it's posted
        // This ensures the timeline starts and posts the completion message at 1 second
        // console.log(
        //   "[TRANSITION TO FREE SPINS CHOICE LOG] Posting DO_TRANSITION_TO_FREE_SPINS_CHOICE (immediately, before StartFeatureTransitionAction)"
        // );
        Zen.Message.postPriority(
          Transition.Operations.DO_TRANSITION_TO_FREE_SPINS_CHOICE
        );

        const targetState = `${GameStates.FREE_SPINS_CHOICE_STARTED}`;
        const stateLevelInfo =
          Zen.StateLevelInfoConfig.getStateInfoConfig(targetState);
        const assetSets = Zen.LevelManager.getRequiredAssetsFromState(
          stateLevelInfo,
          true
        );
        // console.log(
        //   "[TRANSITION TO FREE SPINS CHOICE LOG] Adding StartFeatureTransitionAction with assetSets:",
        //   assetSets
        // );

        // For FreeSpinsChoice transition, we don't need to fade console (it's already hidden for choice menu)
        // Skip console fade to prevent blocking - just prepare assets if needed
        // Use StartFeatureTransitionAction but skip console fade and wait
        this._actions.add(
          new Zen.Slots.StartFeatureTransitionAction(
            assetSets,
            false, // doConsoleFadeOut = false (don't fade console)
            true, // doSpinDisable = true
            false // waitForConsoleFade = false (don't wait)
          )
        );

        // If defined, wait before the transition actually starts.
        if (this._initialDelay !== undefined) {
          // console.log(
          //   "[TRANSITION TO FREE SPINS CHOICE LOG] Adding initial delay:",
          //   this._initialDelay
          // );
          this._actions.add(
            new Zen.TimerSecondsAction(
              "BaseToFSChoice_InitialDelay",
              this._initialDelay
            )
          );
        }

        // The transition to free spins choice has completed.
        // We're already subscribed to the message (subscribed at the start of execute())
        // The timeline or fallback timer will post it after 1 second
        // console.log(
        //   "[TRANSITION TO FREE SPINS CHOICE LOG] Already subscribed to completion message, waiting for it to be posted..."
        // );

        const waitDelay = this._waitForTransitionComplete ? 1.0 : 0.2;
        this._actions.add(
          new Zen.HandleDelayAndMessageAction(
            Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_CHOICE_COMPLETED,
            waitDelay,
            Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_CHOICE_COMPLETED,
            this._waitForTransitionComplete
          )
        );

        // Trigger music layers after the transition completes so the FreeSpinsChoice music does not
        // overlap the transition SFX and ensures the game state has changed before tier evaluation.
        // Use forceUpdate to ensure profile transition happens even when tier levels are the same
        this._actions.add(
          new Zen.MessagePostAction(
            Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
            { forceUpdate: true },
            true
          )
        );
      } else {
        // Show the transition but in its final state, without intro (refresh case).
        this._actions.add(
          new Zen.MessagePostAction(
            Transition.Operations.DO_REFRESH_TO_FREE_SPINS_CHOICE,
            undefined,
            true
          )
        );
      }

      // Update the jackpot level.
      this._actions.add(
        new Zen.MessagePostAction(
          Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL,
          undefined,
          true
        )
      );

      if (this._waitForTransitionComplete) {
        // Ensure the spin button is in the right state once the transition finishes.
        this._actions.add(
          new Zen.Console.SpinButtonReadyForInputAction(
            Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
          )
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
  }
}
