module Game {
  /**
   * Configuration class for a tutorial task.
   * Determines when the tutorial can be shown based on game state.
   */
  export class TutorialTaskConfig extends Zen.BaseTaskConfig {
    /**
     * Specifies the game states where the tutorial is allowed to display.
     */
    public allowedStates: string[];

    /**
     * Populates the configuration fields using values from a JSON object.
     * @param jsonConfiguration The JSON object containing configuration data.
     */
    public populateFromJson(jsonConfiguration: any): void {
      // Populate inherited properties from base config
      super.populateFromJson(jsonConfiguration);

      // Assign allowedStates from JSON or default to BASE_GAME if not provided
      this.allowedStates = jsonConfiguration.allowedStates ?? [
        GameStates.BASE_GAME,
      ];
    }
  }

  /**
   * Registers a factory for creating a TutorialTask using this config class.
   * Maps the type "tutorial" to TutorialTask using TutorialTaskConfig.
   */
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(TutorialTaskConfig, TutorialTask, "tutorial")
  );
}
