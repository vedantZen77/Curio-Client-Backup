module Game {
  /**
   * StartupTask is the initial task executed when the game launches.
   * It handles dependency initialization, startup setup, and post-startup logic.
   */
  export class StartupTask extends Zen.Slots.BaseStartupTask {
    /**
     * Constructs the StartupTask.
     * @param config The configuration used to initialize the startup task.
     */
    public constructor(config: Zen.Slots.BaseStartupTaskConfig) {
      // Initialize the base task with the provided configuration
      super(config);

      // Add a task dependency to initialize dynamic symbol matrix-related logic
      this.add(
        new Zen.Slots.InitializeDynamicSymbolMatrixDependenciesActionBuilder()
      );

      // Define post-startup actions to be executed after initial setup
      this._config.postStartupActions = [
        new InitializeConsoleAction(), // Prepares the console UI
        new StoreInitialFreeGamesOfferAction(), // Stores any free game offer available at launch
        new Zen.Slots.ProgressiveInitializeAction(), // Initializes progressive system (e.g., jackpots)
      ];
    }
  }

  /**
   * Registers a factory so the TaskManager can create an instance of this StartupTask
   * based on a BaseStartupTaskConfig and reference name "startupTask".
   */
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(
      Zen.Slots.BaseStartupTaskConfig,
      StartupTask,
      "startupTask"
    )
  );
}
