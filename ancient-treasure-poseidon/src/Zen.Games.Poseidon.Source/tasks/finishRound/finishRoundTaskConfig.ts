module Game {
  /**
   * Configuration for the finish round task.
   */
  export class FinishRoundTaskConfig extends Zen.Slots
    .BaseFinishRoundTaskConfig {
    /** States that must complete their cycle before continuing */
    public waitForCycleStates: GameStates[];

    /**
     * Populates values from JSON config.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      this.waitForCycleStates = jsonConfiguration.waitForCycleStates;
    }
  }

  // Register task factory.
  Zen.TaskManager.registerFactory(
    new Zen.TaskFactory(FinishRoundTaskConfig, FinishRoundTask, "finishRound")
  );
}
