/// <reference path="../../../Zen/src/behaviors/behaviorFactory.ts" />
/// <reference path="setFreeSpinsChoicePickIndexBehavior.ts" />

module Game {
  /**
   * Configuration for SetFreeSpinsChoicePickIndexBehavior.
   */
  export class SetFreeSpinsChoicePickIndexBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Populates this behavior's values with those provided in the JSON configuration.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      // No additional configuration needed - behavior extracts pickIndex from button names
    }
  }

  // Register the behavior factory
  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      SetFreeSpinsChoicePickIndexBehaviorConfig,
      SetFreeSpinsChoicePickIndexBehavior,
      "setFreeSpinsChoicePickIndex"
    )
  );
}
