module Game {
  /**
   * Configuration class for the StartRoundTask.
   * Inherits from the base start round task config provided by the Zen.Slots framework.
   */
  export class StartRoundTaskConfig extends Zen.Slots.BaseStartRoundTaskConfig {
    /**
     * Populates the config fields from the provided JSON structure.
     * This method can be extended to handle custom properties if needed.
     *
     * @param jsonConfiguration The JSON configuration object from which to populate the values.
     */
    public populateFromJson(jsonConfiguration: any): void {
      // Calls the base method to populate common configuration properties.
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Registers the StartRoundTask type with the TaskManager.
   * Associates the config type, task class, and task name string.
   */
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(StartRoundTaskConfig, StartRoundTask, "startRound")
  );
}
