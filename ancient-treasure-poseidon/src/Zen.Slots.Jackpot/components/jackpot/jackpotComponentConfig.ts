namespace Zen.Slots.Jackpot {
  /**
   * Configuration class for Jackpot components.
   * Holds all configurable parameters and sub-configurations related to jackpot animations, messaging, and tokens.
   */
  export class JackpotComponentConfig extends BaseComponentConfig {
    /**
     * List of required JSON fields for this configuration.
     * These fields must be present when loading from JSON.
     */
    private _requiredFields: string[] = [
      "awardConfig", // Configuration for jackpot award display
      "potAnimatorName", // Name of the pot animator component to use
      "animationConfig", // Names of animations involved in jackpot sequences
    ];

    /**
     * List of optional JSON fields for this configuration.
     * These fields may or may not be present.
     */
    private _optionalFields: string[] = [
      "isListening", // Optional flag to enable/disable message listening
    ];

    /**
     * Configuration for tokens awarded by symbols during jackpot play.
     * Optional; defines how tokens animate and behave.
     */
    public tokenConfig: JackpotTokenConfig;

    /**
     * Configuration for jackpot award presentation such as reveal animations and asset sets.
     */
    public awardConfig: IJackpotAwardConfig;

    /**
     * Animation names used by this component for various states and transitions.
     */
    public animationConfig: IJackpotAnimations;

    /**
     * Name of the Spine or animation component representing the jackpot pot or prize.
     */
    public potAnimatorName: string;

    /**
     * Optional messages sent out at various points in the jackpot presentation sequence.
     */
    public messages: JackpotMessageConfig;

    /**
     * Optional flag indicating if this component listens for incoming jackpot-related messages.
     * NOTE: Handling of this flag might be improved in the core engine later.
     */
    public isListening: boolean;

    /**
     * Populates this config instance from a given JSON object.
     * Ensures required fields are present and initializes sub-configurations.
     * @param jsonConfiguration The JSON configuration object to populate from.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      // Verify that required fields exist in JSON
      this.retrieveRequiredFields(jsonConfiguration, this._requiredFields);

      // Retrieve optional fields if present
      this.retrieveOptionalFields(jsonConfiguration, this._optionalFields);

      // Initialize tokenConfig if present
      let config: any = jsonConfiguration.tokenConfig;
      if (Utilities.exists(config)) {
        this.tokenConfig = new JackpotTokenConfig(
          this.name + ":TokenConfig",
          config
        );
      }

      // Initialize messages config if present
      config = jsonConfiguration.messages;
      if (Utilities.exists(config)) {
        this.messages = new JackpotMessageConfig(config);
      }
    }
  }

  // Register the JackpotComponent factory so the engine can create instances from config
  Zen.ComponentManager.registerFactory(
    new ComponentFactory(
      JackpotComponentConfig,
      JackpotComponent,
      "jackpotComponent"
    )
  );
}
