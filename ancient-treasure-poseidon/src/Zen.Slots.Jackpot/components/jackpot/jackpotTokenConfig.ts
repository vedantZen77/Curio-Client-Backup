namespace Zen.Slots.Jackpot {
  /**
   * Configuration for jackpot tokens awarded by symbols.
   */
  export class JackpotTokenConfig extends BaseConfig {
    // Required and optional config fields for validation
    private _requiredFields: string[] = [
      "tokenAwardAnimatorName",
      "setupMessages",
      "playTokenAwardMessages",
      "numberTokenAwardAnimators",
      "tokenDepositAnimationMappings",
    ];

    private _optionalFields: string[] = [
      "tokenAwardSymbolMessages",
      "tokenDirectAwardMessages",
      "tokensToGrowPot",
      "tokensToGrowOverrides",
      "potGrowthTiers",
      "collapseCollectedTokens",
    ];

    // Configurable properties
    public tokenAwardAnimatorName: string;
    public setupMessages: string[];
    public tokenAwardSymbolMessages: string[];
    public tokenDirectAwardMessages: string[];
    public playTokenAwardMessages: string[];
    public tokenDepositAnimationMappings: NumericDictionary<string>;
    public numberTokenAwardAnimators: number;
    public tokensToGrowPot: number;
    public tokensToGrowOverrides: NumericDictionary<number>;
    public potGrowthTiers: number;
    public collapseCollectedTokens: boolean = false;
    public name: string;

    /**
     * Constructs a JackpotTokenConfig instance.
     * @param name Identifier name for this token config.
     * @param jsonConfiguration JSON data to populate this config.
     */
    public constructor(name: string, jsonConfiguration: any) {
      super();
      this.name = name;
      this.populateFromJson(jsonConfiguration);
    }

    /**
     * Populate config from JSON.
     * Validates required and optional fields,
     * and checks interdependencies between some config options.
     * @param json JSON configuration object.
     */
    public populateFromJson(json: any): void {
      super.populateFromJson(json);

      this.retrieveRequiredFields(json, this._requiredFields);
      this.retrieveOptionalFields(json, this._optionalFields);

      this.validateTokenAwardMessages(json);
      this.validatePotGrowthFields(json);
    }

    /**
     * Ensure at least one token award message type exists.
     */
    private validateTokenAwardMessages(json: any): void {
      const hasSymbolMessages = Utilities.exists(json.tokenAwardSymbolMessages);
      const hasDirectMessages = Utilities.exists(json.tokenDirectAwardMessages);

      if (!hasSymbolMessages && !hasDirectMessages) {
        throw new Zen.MissingConfigFieldError(
          this,
          this.name,
          "tokenAwardSymbolMessages",
          "Jackpot tokenConfig requires either tokenAwardSymbolMessages or tokenDirectAwardMessages."
        );
      }
    }

    /**
     * Ensure tokensToGrowPot and potGrowthTiers are either both present or both absent.
     */
    private validatePotGrowthFields(json: any): void {
      const hasTokensToGrow = Utilities.exists(json.tokensToGrowPot);
      const hasPotGrowthTiers = Utilities.exists(json.potGrowthTiers);

      if (hasTokensToGrow !== hasPotGrowthTiers) {
        throw new Zen.MissingConfigFieldError(
          this,
          this.name,
          "tokensToGrowPot",
          "Jackpot tokenConfig must have both tokensToGrowPot and potGrowthTiers or neither."
        );
      }
    }
  }
}
