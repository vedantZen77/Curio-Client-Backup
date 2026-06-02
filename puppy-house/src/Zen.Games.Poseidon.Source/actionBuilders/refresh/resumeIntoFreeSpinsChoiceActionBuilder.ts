/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../actions/transitions/transitionToFreeSpinsChoiceAction.ts" />
/// <reference path="../../actions/ui/updateConsoleStateAction.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/handleFreeSpinsChoiceSelectionAction.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/waitForFreeSpinsOptionSelectionAction.ts" />
/// <reference path="../../../Zen/src/ui/controls/button/uiButton.ts" />
/// <reference path="../../messages/transitionMessages.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * Handles resuming into Free Spins Choice stage.
   * Uses refresh transition message to snap to the choice menu state.
   */
  export class ResumeIntoFreeSpinsChoiceActionBuilder extends Zen.BaseActionBuilder {
    private _selectionActionQueue: Zen.IActionQueue;
    private _handleSelectionAction: HandleFreeSpinsChoiceSelectionAction;

    public constructor(actionQueue?: Zen.IActionQueue) {
      super();
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Constructor called",
      //   actionQueue ? "with queue" : "without queue"
      // );
    }

    /**
     * Handles resuming into Free Spins Choice stage.
     */
    protected buildOnConditionsPass(): void {
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] buildOnConditionsPass called"
      // );
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      if (spinResult === undefined) {
        console.warn(
          "[RESUME INTO FREE SPINS CHOICE] spinResult is undefined, returning"
        );
        return;
      }

      // Populate the multiplier HUD right away when resuming into the choice menu.
      this.put(new UpdateFreeSpinActiveMultipliersAction());

      // Post refresh message IMMEDIATELY and synchronously before loading levels
      // This ensures behaviors are ready to hide containers when prefabs initialize
      Zen.Message.postPriority(
        Transition.Operations.DO_REFRESH_TO_FREE_SPINS_CHOICE
      );
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Posted DO_REFRESH_TO_FREE_SPINS_CHOICE"
      // );

      // Load levels and assets for this state
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;
      const stateLevelInfo =
        Zen.StateLevelInfoConfig.getStateInfoConfig(gameState);
      const requiredAssetSets: string[] =
        Zen.LevelManager.getRequiredAssetsFromState(stateLevelInfo, true);
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Adding VerifyAssetSetsAction and LevelLoadAction"
      // );
      this.put(new Zen.VerifyAssetSetsAction(requiredAssetSets, true));
      this.put(new Zen.LevelLoadAction(stateLevelInfo.levels));
      
      // Post refresh message again after level load to ensure behaviors attached to newly created elements receive it
      // This ensures maxwaysDisplayExternalContainer and multiplierDisplayBackgroundContainer are hidden
      for (const levelName of stateLevelInfo.levels) {
        this.put(new Zen.WaitForLevelLoadedAction(levelName));
      }
      this.put(
        new Zen.MessagePostAction(
          Transition.Operations.DO_REFRESH_TO_FREE_SPINS_CHOICE,
          undefined,
          true
        )
      );

      // Use refresh transition to snap to choice menu state (will skip posting message again since isRefresh=true)
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Adding TransitionToFreeSpinsChoiceAction"
      // );
      this.put(
        new TransitionToFreeSpinsChoiceAction(
          spinResult.freeSpinsAwarded,
          0,
          true, // isRefresh = true
          spinResult.totalWinAmount
        )
      );

      // Initialize free games and mark game ready
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Adding FreeGamesRefreshAction and GameReadyAction"
      // );
      this.put(new Zen.Slots.FreeGamesRefreshAction());
      this.put(new Zen.Slots.GameReadyAction(0.1));
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
          undefined,
          true
        )
      );

      // Check if we should show the picker or auto-advance
      const freeSpinsChoice = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilFreeSpinsChoice>(
        Zen.GameServiceAdapter.ASFCollection.FREE_SPINS_CHOICE
      );

      // Default to normal flow (backward compatibility)
      const MaxBuyFlag = freeSpinsChoice?.MaxBuyFlag !== undefined
        ? freeSpinsChoice.MaxBuyFlag
        : 0;

      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] MaxBuyFlag:",
      //   MaxBuyFlag,
      //   "freeSpinsChoice:",
      //   freeSpinsChoice
      // );

      // If MaxBuyFlag is 1, skip picker and advance directly to next stage
      if (MaxBuyFlag === 1) {
        // console.log(
        //   "[RESUME INTO FREE SPINS CHOICE] Auto-resolve: skipping picker, advancing to next stage"
        // );
        // Don't show picker, just advance - the game state manager will handle the transition
        // based on the nextStage from the response
        return;
      }

      // MaxBuyFlag === 0: Show the picker as normal
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Showing picker (normal flow)"
      // );

      // Show the free spins option menu first (buttons need to exist before we can listen)
      // console.log("[RESUME INTO FREE SPINS CHOICE] Adding menu show actions");
      this.put(
        new Zen.SetDataAction<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE,
          true
        )
      );

      this.put(
        new Zen.MessagePostAction(
          "Game.FreeSpinsOptionMenu.Operations.SHOW",
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          "SHOW_FREE_SPINS_OPTION_MENU",
          undefined,
          true
        )
      );

      // Small delay to ensure buttons are initialized and ready
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Adding TimerSecondsAction delay"
      // );
      this.put(new Zen.TimerSecondsAction("WaitForMenuInit", 0.1));

      // Wait for option selection using WaitForFreeSpinsOptionSelectionAction (same as normal flow)
      // This action subscribes to ON_OPTION_SELECTED and extracts pickIndex from the message
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Creating WaitForFreeSpinsOptionSelectionAction"
      // );
      const waitForSelectionAction =
        new WaitForFreeSpinsOptionSelectionAction();
      this.put(waitForSelectionAction);

      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE] Added WaitForFreeSpinsOptionSelectionAction to queue"
      // );

      // After selection is received, handle it (same pattern as ShowFreeSpinsOptionMenuAction)
      this.put(
        new Zen.CallbackAction(() => {
          // Get pickIndex from WaitForFreeSpinsOptionSelectionAction (extracted from message)
          const pickIndex = waitForSelectionAction.selectedPickIndex;

          if (pickIndex === undefined || pickIndex < 0 || pickIndex > 7) {
            console.warn(
              "[RESUME INTO FREE SPINS CHOICE] Invalid pickIndex after selection:",
              pickIndex
            );
            return;
          }

          // console.log(
          //   "[RESUME INTO FREE SPINS CHOICE] Selection received, pickIndex:",
          //   pickIndex
          // );

          // Create action queue and add the selection action
          // Store as instance variable to prevent garbage collection
          this._selectionActionQueue = new Zen.ActionQueue(
            "ResumeIntoFreeSpinsChoice_HandleSelection"
          );
          this._handleSelectionAction =
            new HandleFreeSpinsChoiceSelectionAction(pickIndex);
          this._selectionActionQueue.add(this._handleSelectionAction);

          // console.log(
          //   "[RESUME INTO FREE SPINS CHOICE] Executing HandleFreeSpinsChoiceSelectionAction with pickIndex:",
          //   pickIndex
          // );
          this._selectionActionQueue.execute();
        })
      );

      // Update console state to free spins
      this.put(new UpdateConsoleStateAction());

      // Show console and enable controls
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );

      // Restore SPACE_TO_SPIN when resuming into free spins choice after refresh
      // This ensures spacebar functionality works immediately after refresh
      this.put(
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
              Zen.Message.post(Zen.Slots.SettingsMessage.SPACE_TO_SPIN_ENABLED);
            }
          }
        })
      );

      const allowedConsoleStates: string[] = Zen.DataManager.getValue<string[]>(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );
      this.put(
        new Zen.Console.EnableConsoleControlsAction(allowedConsoleStates)
      );

      // Set spin button state
      this.put(
        new Zen.Console.SpinButtonReadyForInputAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );

      // Make game playable
      this.put(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, true)
      );
    }
  }

  // Register this builder for the FREE_SPINS_CHOICE game state (active in choice menu)
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_CHOICE] =
    ResumeIntoFreeSpinsChoiceActionBuilder;

  // Debug: Log registration
  // console.log(
  //   "[RESUME INTO FREE SPINS CHOICE] Builder registered for state:",
  //   GameStates.FREE_SPINS_CHOICE
  // );
}
