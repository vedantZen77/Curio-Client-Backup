module Game {
  /**
   * Configuration class for the "Finish Bonus" task.
   * It extends the base task config without adding new properties.
   */
  export class FinishBonusTaskConfig extends Zen.BaseTaskConfig {
    /**
     * Load config values from JSON.
     * @param jsonConfiguration The JSON object containing configuration values.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  // Register this task type with the TaskManager under the key "finishBonus".
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(FinishBonusTaskConfig, FinishBonusTask, "finishBonus")
  );
}
