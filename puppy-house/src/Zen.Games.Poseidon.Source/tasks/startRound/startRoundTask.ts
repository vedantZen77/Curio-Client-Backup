/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * The StartRoundTask handles the beginning of a game round.
   * This includes actions like sending a spin request, resetting symbols, and setting up the reel spin state.
   */
  export class StartRoundTask
    extends Zen.Slots.BaseStartRoundTask<StartRoundTaskConfig>
    implements Zen.IDataProvider
  {
    /**
     * Context object containing information relevant to the current round.
     * It is recreated each time the task starts.
     */
    protected _roundContext: StartRoundContext;

    /**
     * Constructs a new instance of the StartRoundTask.
     * Registers itself as a data provider.
     *
     * @param config Configuration object for the task.
     */
    public constructor(config: StartRoundTaskConfig) {
      super(config);

      // Register this task as a data provider to make round-specific data available.
      Zen.DataManager.registerProvider(this);
    }

    /**
     * Cleans up resources and unregisters the task as a data provider.
     */
    public destroy(): void {
      Zen.DataManager.unregisterProvider(this);
      super.destroy();
    }

    /**
     * Starts the round logic.
     * This sets up animations, builds the round, and completes the task.
     *
     * @param onComplete Callback invoked when task is completed.
     */
    public start(onComplete: Zen.BaseTaskCompleteCallback): void {
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as string;
      const isFreeSpinsChoiceState: boolean =
        gameState === GameStates.FREE_SPINS_CHOICE_STARTED ||
        gameState === GameStates.FREE_SPINS_CHOICE;
      const isFreeSpinsOptionMenuActive: boolean =
        Zen.DataManager.getValue<boolean>(Game.FreeSpinsOptionMenu.Data.ACTIVE) ===
        true;

      // Defensive no-op: even if another path calls StartRoundTask during picker flow,
      // do not touch symbol/reel state; option selection must complete first.
      if (isFreeSpinsChoiceState || isFreeSpinsOptionMenuActive) {
        onComplete?.(this);
        return;
      }

      // Prepare the task and round context.
      this.initialize();

      this.add(
        new SetSymbolsToAnimationStateAction(
          GameDataContainer.SYMBOL_MATRIX_NAME,
          Zen.Slots.SymbolAnimationStates.STATIC
        )
      );

      // Adds the logic to initiate the round (i.e., make spin request, setup reels, etc.)
      this.add(new StartRoundActionBuilder(this._roundContext));

      // Mark the task as complete once the round setup is done.
      this.add(new Zen.TaskCompleteAction(onComplete, this));

      // Begin executing the queued actions.
      this.execute();
    }

    /**
     * Provides dynamic values from this task to other parts of the system.
     * For example: what was the game state when the round started.
     *
     * @param propertyName Name of the property being requested.
     * @param param Optional parameter for the property.
     * @returns The requested value.
     */
    public getValue<T>(propertyName: any, param?: any): T {
      let value: any;

      switch (propertyName) {
        case General.Data.GAME_STATE_AT_START_OF_ROUND:
          // Return the game state at the time the round started.
          // If not available (e.g., first spin), fall back to the current game state.
          value =
            this._roundContext?.gameState ??
            Zen.DataManager.getValue(Zen.Slots.GameServiceData.GAME_STATE);
          break;
      }

      return value as T;
    }

    /**
     * Initializes the round context and base task setup.
     */
    protected initialize(): void {
      super.initialize();

      // Create a fresh context object for this round.
      this._roundContext = new StartRoundContext(this._config);
    }
  }
}
