/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * The StartGameTask is responsible for initializing the game right after the intro screen ends.
   * It sets up the game in its initial playable state.
   */
  export class StartGameTask extends Zen.BaseTask<StartGameTaskConfig> {
    /**
     * Constructor for StartGameTask.
     * @param config Configuration object containing any startup task data.
     */
    public constructor(config: StartGameTaskConfig) {
      // Pass the task name and config to the base class constructor.
      super(config.name, config);
    }

    /**
     * Entry point for task execution. Called when the task begins.
     * @param onComplete Callback to execute when the task finishes.
     */
    public start(onComplete: Zen.BaseTaskCompleteCallback): void {
      // Clears any previously added actions before starting a new task.
      this.clear();

      // Fetch the spin result data from the last round.
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      // Fetch the current game state (e.g., base, bonus, etc.)
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;

      // Get state-level config for this game state (like what levels to load, etc.)
      const stateLevelInfo =
        Zen.StateLevelInfoConfig.getStateInfoConfig(gameState);

      // Determine which asset sets are needed for this state, including optional sets.
      const requiredAssetSets: string[] =
        Zen.LevelManager.getRequiredAssetsFromState(stateLevelInfo, true);

      // Set the current multiplier to be used (e.g., x2, x5) from the spin result.
      this.add(
        new Zen.SetDataAction(
          General.Data.CURRENT_MULTIPLIER,
          spinResult.activeMultiplier
        )
      );

      // Ensure all required assets for this state are loaded before continuing.
      this.add(new Zen.VerifyAssetSetsAction(requiredAssetSets, true));

      // Load all necessary visual levels (UI, base game, etc.)
      this.add(new Zen.LevelLoadAction(stateLevelInfo.levels));

      // Show or distribute UI fields (like jackpot meter) on console initially.
      this.add(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS,
          undefined,
          true
        )
      );

      // Update the console UI state to reflect current game values.
      this.add(new UpdateConsoleStateAction());

      // Set up the player's coin size options and internal values.
      this.add(new Zen.Slots.InitializeCoinSizeAction());

      // Handle regulatory flag for hiding the discard icon in free games.
      if (
        Zen.DataManager.getValue(
          Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_DISCARD_ICON
        )
      ) {
        this.add(
          new Zen.MessagePostAction(Zen.Slots.FreeGamesMessage.REMOVE_DISCARD)
        );
      }

      // Handle regulatory flag for hiding the expiration icon in free games.
      if (
        Zen.DataManager.getValue(
          Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_EXPIRATION
        )
      ) {
        this.add(
          new Zen.MessagePostAction(
            Zen.Slots.FreeGamesMessage.REMOVE_EXPIRATION
          )
        );
      }

      // Handle regulatory flag for hiding the expiration icon in free games.
      if (
        Zen.DataManager.getValue(
          Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_PLAY_LATER_BUTTON
        )
      ) {
        this.add(
          new Zen.MessagePostAction(
            Zen.Slots.FreeGamesMessage.PLAY_LATER_BUTTON_SHOW
          )
        );
        // console.log("SHOW_FREE_GAMES_PLAY_LATER_BUTTON message sent");
      }

      // Set up the free spins meter (usually for UI display).
      this.add(new SetFreeSpinsSpinCountMeterAction());

      // Restore the symbol matrix (main reel layout) using saved reel state symbols.
      this.add(
        new Zen.Slots.RestoreSymbolMatrixAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          spinResult.reelState.symbolList
        )
      );

      // Set the symbol animation state (e.g., idle, spinning) for main matrix.
      this.add(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );

      // Restore bonus symbol matrix (for bonus reels or triggers).
      this.add(
        new Zen.Slots.RestoreSymbolMatrixAction(
          GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
          GameUtilities.getBonusMatrixSymbols()
        )
      );

      // Set idle animation state for the bonus symbol matrix as well.
      this.add(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.BONUS_SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.IDLE
        )
      );

      // Hide tutorial panel for now (may be shown later).
      this.add(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.HIDE_TUTORIAL_PANEL,
          undefined,
          true
        )
      );

      // Trigger music to start playing for this game session.
      this.add(
        new Zen.MessagePostAction(
          Zen.Slots.GameMessages.MUSIC_LAYER_TRIGGER,
          undefined,
          true
        )
      );

      // Delay transition before loading remaining screen elements.
      this.add(
        new Zen.Slots.LoadCompleteAction(
          Zen.Engine.getConfigSetting<number>("continueToLoadRemainingDelay")
        )
      );

      // Re-distribute console bar fields but now with final state (after UI loads).
      this.add(
        new Zen.MessagePostAction(
          Zen.Console.ConsoleMessage.DISTRIBUTE_CONSOLE_BAR_FIELDS,
          undefined,
          false
        )
      );

      // Mark task as complete.
      this.add(new Zen.TaskCompleteAction(onComplete, this));

      // Start executing the task chain.
      this.execute();
    }
  }
}
