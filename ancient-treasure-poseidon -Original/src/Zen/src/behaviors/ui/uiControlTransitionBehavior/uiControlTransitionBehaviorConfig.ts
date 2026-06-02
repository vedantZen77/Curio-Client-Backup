module Zen {

  /**
   * Represents the configuration for a UIControlTransition behavior.
   */
  export class UIControlTransitionBehaviorConfig extends Zen.BaseBehaviorConfig {

    /**
     * The configured states for control transitions.
     */
    public states: Dictionary<IUIControlTransitionState>;

    /**
     * Populates this behavior's values with those provided in the JSON configuration.
     * @param jsonConfiguration The JSON configuration.
     */
    public populateFromJson( jsonConfiguration ): void {
      super.populateFromJson( jsonConfiguration );

      this.states = jsonConfiguration.states;
    }
  }

  // Register this factory.
  BehaviorManager.registerFactory( new BehaviorFactory( UIControlTransitionBehaviorConfig, UIControlTransitionBehavior, "uiControlTransition" ) );
}