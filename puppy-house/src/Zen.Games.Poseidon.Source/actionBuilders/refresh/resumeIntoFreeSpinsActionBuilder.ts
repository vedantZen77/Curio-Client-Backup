/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../../Zen.GameServiceAdapter.Anvil/AnvilClient.ts" />

module Game {
  /**
   * Handles resuming into free spins states.
   */
  export class ResumeIntoFreeSpinsActionBuilder extends Zen.BaseActionBuilder {
    /**
     * Handles resuming into free spins states.
     */
    protected buildOnConditionsPass(): void {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;

      // Check if we're coming from FreeSpinsChoice stage (after option selection)
      const slotResult =
        Zen.GameServiceAdapter.AnvilClient.getContainer<Zen.GameServiceAdapter.AnvilSlotResult>(
          Zen.GameServiceAdapter.ASFCollection.SLOT_RESULTS
        );

      if (slotResult && this.shouldResumeIntoFreeSpins(slotResult)) {
        this.updateInitialStates(gameState);
        this.transitionToFreeSpins(spinResult, gameState);
        this.handlePostBonusCompletion(gameState);
        this.finalizeUI();
      }
      // If coming from BaseGame, the FREE_SPINS_CHOICE_STARTED handler will take over
    }

    private shouldResumeIntoFreeSpins(
      slotResult: Zen.GameServiceAdapter.AnvilSlotResult
    ): boolean {
      const stages = [
        slotResult.currentStage,
        slotResult.nextStage,
        (slotResult as any)?.previousStage,
      ];

      return stages.some((stage) => {
        if (!stage) {
          return false;
        }

        const normalizedStage = stage.toLowerCase();

        return normalizedStage.includes("freespins");
      });
    }

    private updateInitialStates(gameState: string): void {
      this.put(
        new Zen.MessagePostAction(
          Game.Jackpot.Operations.DO_UPDATE_POT_LEVEL,
          undefined,
          true
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE
        )
      );
      this.put(
        new Zen.MessagePostAction(
          Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
          GameFeature.FREE_SPINS
        )
      );

      if (gameState === GameStates.BONUS_COMPLETE_FREE_SPINS) {
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH,
            GameFeature.PICK_BONUS
          )
        );
      }
    }

    private transitionToFreeSpins(
      spinResult: Zen.Slots.ISpinResult,
      gameState: string
    ): void {
      const freeSpinsAwarded =
        Game.resolveFreeSpinsMetricFromSpinResult(
          spinResult,
          "freeSpinsAwarded"
        ) ??
        spinResult.freeSpinsAwarded ??
        0;
      this.put(
        new TransitionToFreeSpinsAction(
          freeSpinsAwarded,
          0,
          true,
          spinResult.totalWinAmount,
          gameState === GameStates.BONUS_COMPLETE_FREE_SPINS
        )
      );
      // Only trigger the full intro fade when resuming into the "started" states
      // (i.e. before the first free spin). For mid-feature refreshes (ongoing
      // free spins) we still post the refresh notification so UI can update,
      // but we avoid re-playing the intro animations.
      const isStartState =
        gameState === GameStates.FREE_SPINS_STARTED ||
        gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
        gameState === GameStates.MAX_FREE_SPINS_STARTED;

      if (isStartState) {
        this.put(
          new Zen.MessagePostAction(
            "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
            undefined,
            true
          )
        );
      }

      // Always post the refresh notification so components that need to update
      // their values on refresh can do so, but avoid replaying the intro
      // animations unless this is the starting state.
      this.put(
        new Zen.MessagePostAction(
          "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
          undefined,
          true
        )
      );

      this.put(new Zen.CallbackAction(GameUtilities.sortSymbols));
      this.put(
        new Zen.MessagePostAction(Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER)
      );
      this.put(new Zen.Slots.GameReadyAction(0.1));
    }

    private handlePostBonusCompletion(gameState: string): void {
      if (gameState === GameStates.BONUS_COMPLETE_FREE_SPINS) {
        this.put(new Zen.Slots.FreeGamesUpdateConsoleAction(false));
        this.put(new TransitionFromPickBonusAction());
        this.put(
          new Zen.MessagePostAction(
            Zen.Slots.GameplayMessage.FEATURE_COMPLETE,
            GameFeature.PICK_BONUS
          )
        );
      }
    }

    private finalizeUI(): void {
      this.put(
        new Zen.Console.SpinButtonReadyForInputAction(
          Zen.Console.SpinButtonStates.STATE_FREESPIN_READY_TO_SPIN
        )
      );
      this.put(new Zen.Slots.FreeGamesRefreshAction());
      this.put(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.SHOW_BASE_GAME_CONSOLE,
          undefined,
          true
        )
      );

      // Restore SPACE_TO_SPIN when resuming into free spins after refresh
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
      // Force enable console controls to ensure buttons are interactive after refresh
      this.put(
        new Zen.MessagePostAction(Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS)
      );

      this.put(
        new Zen.SetDataAction<boolean>(Zen.Slots.GameData.GAME_PLAYABLE, true)
      );
    }
  }

  // Register this builder once per game state.
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS_STARTED] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.BONUS_COMPLETE_FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.SUPER_FREE_SPINS_STARTED] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.SUPER_FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.MAX_FREE_SPINS_STARTED] =
    ResumeIntoFreeSpinsActionBuilder;
  Zen.Slots.ActionBuilders.REFRESH[GameStates.MAX_FREE_SPINS] =
    ResumeIntoFreeSpinsActionBuilder;
}
