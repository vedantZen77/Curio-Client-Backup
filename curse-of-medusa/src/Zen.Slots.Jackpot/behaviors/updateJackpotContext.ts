module Zen.Slots.Jackpot {
  /**
   * On message, collects the jackpot token context from the data manager and updates the jackpot handler.
   * WARNING: This overwrites any existing context.
   */
  export class UpdateJackpotContextBehavior extends Zen.TriggerOnMessageBehavior {
    /** Casted configuration specific to this behavior */
    protected _config: UpdateJackpotContextConfig;

    /**
     * Initializes the behavior using provided configuration.
     * @param config Configuration object for jackpot token logic.
     */
    public constructor(config: UpdateJackpotContextConfig) {
      super(config);
      this._config = config;
    }

    /**
     * Triggered when the configured message is received.
     * Gathers token data, calculates tier, and sends jackpot context update.
     */
    public trigger(userData: any): void {
      let tokenCollection = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.TOKEN,
        this._config.contextName
      );

      // Handle missing token context based on config
      if (!Zen.Utilities.exists(tokenCollection)) {
        if (this._config.clearIfUndefined) {
          tokenCollection = 0;
        } else {
          return;
        }
      }

      // Extract total awarded token count
      const tokens = this.extractTokenCount(tokenCollection);
      if (!Zen.Utilities.exists(tokens) || isNaN(tokens)) {
        zenDiagnostics.warn(
          `UpdateJackpotContextBehavior.trigger:: Unable to parse jackpot token number from context '${this._config.contextName}'.\nContext returned: `,
          tokenCollection
        );
        return;
      }

      // Calculate the jackpot growth tier and remaining tokens
      let { tier, remainingTokens } = this.calculateTier(tokens);

      // Cap tier if a maximum is defined
      if (Utilities.exists(this._config.potGrowthTiers)) {
        tier = Math.min(tier, this._config.potGrowthTiers);
      }

      // Build jackpot context object and post it
      const jackpotContext: Zen.Slots.Jackpot.IJackpotContext = {
        awardedTokenIndices: undefined,
        jackpotGrowthTier: tier,
        numberTokensDeposited: remainingTokens,
      };

      Zen.Message.postPriority(
        Zen.Slots.Jackpot.JackpotMessages.SET_JACKPOT_CONTEXT,
        jackpotContext
      );
    }

    /**
     * Attempts to extract token count from the token collection object.
     */
    private extractTokenCount(tokenCollection: any): number {
      let tokens: number = NumberUtilities.parseInt(tokenCollection);

      // If it's not a number, try extracting from tokenIDsAwarded array
      if (isNaN(tokens)) {
        tokens = tokenCollection.tokenIDsAwarded?.length;
      }

      return tokens;
    }

    /**
     * Calculates the growth tier based on token thresholds.
     * Supports both uniform and tier-specific thresholds.
     */
    private calculateTier(initialTokens: number): {
      tier: number;
      remainingTokens: number;
    } {
      let tier = 0;
      let tokens = initialTokens;

      const overrides = this._config.tokensToGrowOverrides;

      if (overrides && Object.keys(overrides).length > 0) {
        // Handle tier-based thresholds
        while (tokens > 0) {
          const tokensToGrow = overrides[tier] ?? this._config.tokensToGrowPot;

          if (tokens < tokensToGrow) break;

          tier++;
          tokens -= tokensToGrow;
          tokens = Math.max(0, tokens); // Prevent negatives
        }
      } else {
        // Handle single fixed threshold
        tier = Math.floor(tokens / this._config.tokensToGrowPot);
        tokens = tokens % this._config.tokensToGrowPot;
      }

      return { tier, remainingTokens: tokens };
    }

    /**
     * Clones this behavior using the same configuration.
     */
    public clone(): IBehavior {
      return new UpdateJackpotContextBehavior(this._config);
    }
  }
}
