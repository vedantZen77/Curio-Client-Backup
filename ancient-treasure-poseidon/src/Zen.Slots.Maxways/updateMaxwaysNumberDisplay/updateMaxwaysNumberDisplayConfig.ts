module Zen.Slots.Maxways {
  /**
   * Represents the configuration for an instance of the UpdateMaxwaysNumberDisplayBehavior class.
   */
  export class UpdateMaxwaysNumberDisplayBehaviorConfig extends TriggerOnMessageBehaviorConfig {
    public messages: string[] = [
      SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED,
      ClientServiceMessage.GAME_READY,
    ];
    public resetMessages: string[] = [ReelMessage.SPIN_START];
    public resetToZero: boolean = false;
    public collapseInQuickSpin: boolean = false;
    public collapseInQuickStop: boolean = true;
    public finalReelIndex: number;
    public resetFadeDuration: number = 0.25;

    /**
     * Populates this behavior's values with those provided in the JSON configuration.
     * @param jsonConfiguration The JSON configuration.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      this.populateOptionalFields(jsonConfiguration);
    }

    /**
     * Retrieves and sets optional fields from the JSON configuration.
     * @param jsonConfiguration The JSON configuration.
     */
    private populateOptionalFields(jsonConfiguration: any): void {
      this.retrieveOptionalFields(jsonConfiguration, [
        "resetMessages",
        "resetToZero",
        "collapseInQuickSpin",
        "collapseInQuickStop",
        "finalReelIndex",
        "resetFadeDuration",
      ]);
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      UpdateMaxwaysNumberDisplayBehaviorConfig,
      UpdateMaxwaysNumberDisplayBehavior,
      "updateMaxwaysNumberDisplay"
    )
  );
}
