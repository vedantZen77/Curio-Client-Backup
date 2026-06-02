/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../actions/transitions/transitionToFreeSpinsChoiceAction.ts" />
/// <reference path="../../actions/ui/updateConsoleStateAction.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/handleFreeSpinsChoiceSelectionAction.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/waitForFreeSpinsOptionSelectionAction.ts" />
/// <reference path="../../messages/transitionMessages.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * Handles resuming into Free Spins Choice Started stage.
   * Uses refresh transition message to snap to the choice menu state.
   */
  export class ResumeIntoFreeSpinsChoiceStartedActionBuilder extends Zen.BaseActionBuilder {
    /**
     * Handles resuming into Free Spins Choice Started stage.
     */
    protected buildOnConditionsPass(): void {
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] buildOnConditionsPass called"
      // );
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      if (spinResult === undefined) {
        console.warn(
          "[RESUME INTO FREE SPINS CHOICE STARTED] spinResult is undefined, returning"
        );
        return;
      }

      // Ensure the active multiplier display is populated immediately after refresh.
      this.put(new UpdateFreeSpinActiveMultipliersAction());

      // Post refresh message IMMEDIATELY and synchronously before loading levels
      // This ensures behaviors are ready to hide containers when prefabs initialize
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Posting DO_REFRESH_TO_FREE_SPINS_CHOICE"
      // );
      Zen.Message.postPriority(
        Transition.Operations.DO_REFRESH_TO_FREE_SPINS_CHOICE
      );

      // Load levels and assets for this state
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;
      const stateLevelInfo =
        Zen.StateLevelInfoConfig.getStateInfoConfig(gameState);
      const requiredAssetSets: string[] =
        Zen.LevelManager.getRequiredAssetsFromState(stateLevelInfo, true);
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Adding VerifyAssetSetsAction and LevelLoadAction",
      //   "assetSets:",
      //   requiredAssetSets,
      //   "levels:",
      //   stateLevelInfo.levels
      // );

      // Activate asset sets first to ensure they start loading
      if (requiredAssetSets.length > 0) {
        // console.log(
        //   "[RESUME INTO FREE SPINS CHOICE STARTED] Activating asset sets:",
        //   requiredAssetSets
        // );
        Zen.AssetManager.activateAssetSets(requiredAssetSets, true);
      }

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

      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] VerifyAssetSetsAction and LevelLoadAction added to queue"
      // );

      // // Use refresh transition to snap to choice menu state (will skip posting message again since isRefresh=true)
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Adding TransitionToFreeSpinsChoiceAction (refresh)"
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
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Adding FreeGamesRefreshAction and GameReadyAction"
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
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] MaxBuyFlag:",
      //   MaxBuyFlag,
      //   "freeSpinsChoice:",
      //   freeSpinsChoice
      // );

      // If MaxBuyFlag is 1, skip picker and advance directly to next stage
      if (MaxBuyFlag === 1) {
        // console.log(
        //   "[RESUME INTO FREE SPINS CHOICE STARTED] Auto-resolve: skipping picker, advancing to next stage"
        // );
        // Don't show picker, just advance - the game state manager will handle the transition
        // based on the nextStage from the response
        return;
      }

      // MaxBuyFlag === 0: Show the picker as normal
      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Showing picker (normal flow)"
      // );

      // Show the free spins option menu after refresh transition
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

      // Don't show console or enable controls here - they should remain hidden during choice menu
      // The console will be shown after the transition to FreeSpins completes (handled by FreeSpinsStartedFinishRoundActionBuilder)
      // This prevents the glitch where console appears briefly during transition

      // Wait for option selection using WaitForFreeSpinsOptionSelectionAction (same as normal flow)
      // This action subscribes to ON_OPTION_SELECTED and extracts pickIndex from the message
      const waitForSelectionAction =
        new WaitForFreeSpinsOptionSelectionAction();
      this.put(waitForSelectionAction);

      // console.log(
      //   "[RESUME INTO FREE SPINS CHOICE STARTED] Added WaitForFreeSpinsOptionSelectionAction to queue"
      // );

      // After selection is received, handle it (same pattern as ShowFreeSpinsOptionMenuAction)
      this.put(
        new Zen.CallbackAction(() => {
          // Get pickIndex from WaitForFreeSpinsOptionSelectionAction (extracted from message)
          const pickIndex = waitForSelectionAction.selectedPickIndex;

          if (pickIndex === undefined || pickIndex < 0 || pickIndex > 7) {
            console.warn(
              "[RESUME INTO FREE SPINS CHOICE STARTED] Invalid pickIndex after selection:",
              pickIndex
            );
            return;
          }

          // console.log(
          //   "[RESUME INTO FREE SPINS CHOICE STARTED] Selection received, pickIndex:",
          //   pickIndex
          // );

          // Create action queue and add the selection action
          const selectionActionQueue = new Zen.ActionQueue(
            "ResumeIntoFreeSpinsChoiceStarted_HandleSelection"
          );
          const handleSelectionAction =
            new HandleFreeSpinsChoiceSelectionAction(pickIndex);
          selectionActionQueue.add(handleSelectionAction);

          // console.log(
          //   "[RESUME INTO FREE SPINS CHOICE STARTED] Executing HandleFreeSpinsChoiceSelectionAction with pickIndex:",
          //   pickIndex
          // );
          selectionActionQueue.execute();
        })
      );
    }
  }

  // Register this builder for the FREE_SPINS_CHOICE_STARTED game state
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_CHOICE_STARTED] =
    ResumeIntoFreeSpinsChoiceStartedActionBuilder;
}
