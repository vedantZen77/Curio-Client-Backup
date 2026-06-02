module Game {
  /**
   * Configuration class for the StartGameTask.
   * This holds any configuration values needed when starting the game.
   */
  export class StartGameTaskConfig extends Zen.BaseTaskConfig {
    /**
     * Populates the configuration values from a JSON object.
     * This is usually called when task config is deserialized from a file or network.
     *
     * @param jsonConfiguration The source JSON containing task configuration.
     */
    public populateFromJson(jsonConfiguration: any): void {
      // Let the base class handle basic population.
      super.populateFromJson(jsonConfiguration);

      // Additional custom config values can be handled here if needed in future.
    }
  }

  /**
   * Registers a factory with the TaskManager.
   * This allows StartGameTask instances to be created dynamically using the config type and key.
   *
   * Parameters:
   * - Config class type
   * - Task class type
   * - Task key string identifier
   */
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(StartGameTaskConfig, StartGameTask, "startGame")
  );
}
