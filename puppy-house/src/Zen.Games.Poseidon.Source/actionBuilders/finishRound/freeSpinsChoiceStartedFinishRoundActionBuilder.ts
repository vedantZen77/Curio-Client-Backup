/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../actionBuilders.ts" />
/// <reference path="baseFinishRoundActionBuilder.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/prepareShowOnFsTransitionCompleteAction.ts" />
/// <reference path="../../actions/freeSpinsOptionMenu/showFreeSpinsOptionMenuAction.ts" />
/// <reference path="../../actions/transitions/transitionToFreeSpinsChoiceAction.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * End of round handler for Free Spins Choice Started stage.
   * Handles the transition from BaseGame to FreeSpinsChoice (shows the 7 option menu).
   */
  export class FreeSpinsChoiceStartedFinishRoundActionBuilder extends BaseFinishRoundActionBuilder {
    /**
     * Executes actions for transitioning into Free Spins Choice stage.
     */
    protected buildOnConditionsPass(): void {
      super.buildOnConditionsPass();

      // Stop any ongoing win presentation.
      this.put(new InterruptWinPresentationAction());

      // Reset multiplier to 1 at start of free spins.
      this.put(new Zen.SetDataAction(General.Data.CURRENT_MULTIPLIER, 1));

      // Update the active multiplier list immediately so UI shows values during choice.
      this.put(new UpdateFreeSpinActiveMultipliersAction());

      // Hide console/controls while the choice menu is active.
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.HIDE_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_DISABLED
        )
      );

      // Ensure the FreeSpinsChoice asset set is loaded before starting the transition
      const stateLevelInfo = Zen.StateLevelInfoConfig.getStateInfoConfig(
        `${GameStates.FREE_SPINS_CHOICE_STARTED}`
      );
      const requiredAssetSets = Zen.LevelManager.getRequiredAssetsFromState(
        stateLevelInfo,
        true
      );
      if (requiredAssetSets?.length > 0) {
        Zen.AssetManager.activateAssetSets(requiredAssetSets, true);
        this.put(new Zen.VerifyAssetSetsAction(requiredAssetSets, true));
      }

      // Check if we should show the picker or auto-advance
      const freeSpinsChoice = Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilFreeSpinsChoice>(
        Zen.GameServiceAdapter.ASFCollection.FREE_SPINS_CHOICE
      );

      // Default to normal flow (backward compatibility)
      const MaxBuyFlag = freeSpinsChoice?.MaxBuyFlag !== undefined
        ? freeSpinsChoice.MaxBuyFlag
        : 0;

      // console.log(
      //   "[FREE SPINS CHOICE STARTED] MaxBuyFlag:",
      //   MaxBuyFlag,
      //   "freeSpinsChoice:",
      //   freeSpinsChoice
      // );

      // If MaxBuyFlag is 1, skip picker and send auto-resolve request
      if (MaxBuyFlag === 1) {
        // console.log(
        //   "[FREE SPINS CHOICE STARTED] Auto-resolve: skipping picker, sending auto-resolve request with pickIndex=8"
        // );

        // Post message to trigger sending the second request with pickIndex=8
        // This will be handled by a listener in gameDataContainer
        this.put(
          new Zen.MessagePostAction(
            Game.Transition.Operations.DO_SEND_AUTO_RESOLVE_FREE_SPINS_CHOICE_REQUEST,
            undefined,
            true
          )
        );

        // Don't show picker - the request will be sent and response will transition to MaxFreeSpins
        return;
      }

      // MaxBuyFlag === 0: Show the picker as normal
      // console.log(
      //   "[FREE SPINS CHOICE STARTED] Showing picker (normal flow)"
      // );

      // Mark the menu active immediately so it can be shown right away
      this.put(
        new Zen.SetDataAction<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE,
          true
        )
      );

      // Trigger transition into free spins choice stage (BaseGame -> FreeSpinsChoice).
      this.put(
        new TransitionToFreeSpinsChoiceAction(
          this._roundContext.spinResult.freeSpinsAwarded,
          0,
          false,
          this._roundContext.spinResult.totalWinAmount,
          false
        )
      );

      // Show the Free Spins option menu as soon as the transition completes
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

      // Present the Free Spins option menu (7 options) - this will wait for user selection
      this.put(new ShowFreeSpinsOptionMenuAction());
    }
  }

  // Register this builder for the FREE_SPINS_CHOICE_STARTED game state
  ActionBuilders.FINISH_ROUND[GameStates.FREE_SPINS_CHOICE_STARTED] =
    FreeSpinsChoiceStartedFinishRoundActionBuilder;
}
