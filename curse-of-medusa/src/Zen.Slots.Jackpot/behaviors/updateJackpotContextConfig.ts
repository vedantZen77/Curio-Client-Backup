module Zen.Slots.Jackpot {
  /**
   * Configuration class for the UpdateJackpotContextBehavior.
   *
   * Defines the input schema expected from JSON and stores all required
   * parameters for calculating jackpot token tier progression.
   */
  export class UpdateJackpotContextConfig extends Zen.TriggerOnMessageBehaviorConfig {
    /** List of required configuration field names. */
    private readonly _requiredFields: string[] = ["contextName"];

    /** List of optional configuration field names. */
    private readonly _optionalFields: string[] = [
      "tokensToGrowPot",
      "tokensToGrowOverrides",
      "potGrowthTiers",
      "clearIfUndefined",
    ];

    /** Name of the context key in the data manager that holds token information. */
    public contextName: string;

    /**
     * Base number of tokens required to progress one tier of jackpot growth.
     * Used if no per-tier override is provided.
     */
    public tokensToGrowPot: number;

    /**
     * Optional: Per-tier override values for tokens required to grow to the next tier.
     * Example: { 0: 10, 1: 15 } means tier 0→1 needs 10 tokens, tier 1→2 needs 15 tokens.
     */
    public tokensToGrowOverrides: NumericDictionary<number>;

    /**
     * The maximum number of growth tiers. Tier progression is capped at this value.
     */
    public potGrowthTiers: number;

    /**
     * If true, sets the token count to 0 when the data manager returns an undefined value.
     * Useful for forcing a reset when no data is found.
     */
    public clearIfUndefined: boolean = false;

    /**
     * Populates this configuration instance from the given JSON object.
     *
     * - Validates required fields are present
     * - Extracts both required and optional fields
     *
     * @param jsonConfiguration The JSON object with config values.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      // Ensures required fields are present
      this.retrieveRequiredFields(jsonConfiguration, this._requiredFields);

      // Safely retrieves optional fields if available
      this.retrieveOptionalFields(jsonConfiguration, this._optionalFields);
    }
  }

  /**
   * Registers this configuration and behavior with the global behavior factory.
   */
  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      UpdateJackpotContextConfig,
      UpdateJackpotContextBehavior,
      "updateJackpotContext"
    )
  );
}
