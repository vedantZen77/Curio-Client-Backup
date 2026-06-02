/// <reference path="providers/AnvilBonusGameProvider.ts" />

module Zen.GameServiceAdapter {
  /**
   * Translation class for Anvil packet information.
   * Handles the conversion of Anvil-specific data structures to the ASF framework.
   */
  export class AnvilTranslator extends ASFTranslator {
    /**
     * Create new instance of ASFTranslator with Anvil-specific configuration.
     * @param integrationType The type of integration being used.
     * @param config The Anvil configuration containing game-specific settings.
     */
    public constructor(integrationType: string, config: AnvilConfiguration) {
      super("AnvilTranslator", integrationType, config);
      this.registerDataProviders(config);
    }

    /**
     * Registers all required data providers based on the configuration.
     * @param config The Anvil configuration to determine which providers to register.
     */
    private registerDataProviders(config: AnvilConfiguration): void {
      this.registerReelProvider(config);
      this.registerBonusGameProvider(config);
      this.registerRespinProvider(config);
      this.registerProgressiveProvider(config);
    }

    /**
     * Registers the appropriate reel provider based on configuration.
     * @param config The Anvil configuration.
     */
    private registerReelProvider(config: AnvilConfiguration): void {
      if (config.isCascadingReels) {
        if (config.featureInfo.maxwaysInfo !== undefined) {
          Zen.DataManager.registerProvider(
            new AnvilMaxwaysCascadeProvider(config)
          );
        } else {
          Zen.DataManager.registerProvider(new AnvilCascadeProvider(config));
        }
      } else {
        Zen.DataManager.registerProvider(new AnvilSpinningReelProvider(config));
      }
    }

    /**
     * Registers the bonus game provider if the game supports bonus games.
     * @param config The Anvil configuration.
     */
    private registerBonusGameProvider(config: AnvilConfiguration): void {
      if (Boolean(config.featureInfo.hasBonusGame)) {
        Zen.DataManager.registerProvider(new AnvilBonusGameProvider(config));
      }
    }

    /**
     * Registers the respin provider if the game supports respin features.
     * @param config The Anvil configuration.
     */
    private registerRespinProvider(config: AnvilConfiguration): void {
      if (config.featureInfo.reelBetMode !== undefined) {
        Zen.DataManager.registerProvider(new AnvilRespinProvider(config));
      }
    }

    /**
     * Registers the progressive provider if the game supports progressive features.
     * @param config The Anvil configuration.
     */
    private registerProgressiveProvider(config: AnvilConfiguration): void {
      if (Boolean(config.featureInfo.hasProgressive)) {
        Zen.DataManager.registerProvider(new AnvilProgressiveProvider(config));
      }
    }

    /**
     * Requests a value from the data provider.
     * @param propertyName The property name of value to retrieve.
     * @param param Optional parameter for the request.
     * @returns The requested value.
     */
    public getValue<T>(propertyName: string, param?: any): T {
      let value: any;

      switch (propertyName) {
        case Zen.Slots.SlotData.FREE_SPINS_ADDED:
          value = this.getAnvilFreeSpinsAdded();
          break;
        case Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION:
          value = this.getPurchaseOptions();
          break;
        case Zen.Slots.BetData.CURRENT_PURCHASE_OPTION_INDEX:
          value = this.getCurrentPurchaseOptionIndex();
          break;
        case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
        case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
          value = this.getFreeSpinsInfo<T>(propertyName, param as string);
          break;
        default:
          value = super.getValue(propertyName, param);
      }

      return value as T;
    }

    /**
     * Set a value in the consumer.
     * @param propertyName The property name of the value to set.
     * @param value The value to set.
     * @returns TRUE if the value was actually set.
     */
    public setValue<T extends any>(
      propertyName: string,
      value: T,
      param?: any
    ): boolean {
      switch (propertyName) {
        case Zen.Slots.BetData.CURRENT_PURCHASE_OPTION_INDEX:
          return this.doPurchaseOptionChange(value as unknown as number);
        default:
          return super.setValue<T>(propertyName, value);
      }
    }

    /**
     * Gets the number of free spins added to the current game state.
     * @returns The number of free spins added.
     */
    private getAnvilFreeSpinsAdded(): number {
      const slotData = ASFClient.getContainer<AnvilSlotResult>(
        ASFCollection.SLOT_RESULTS
      );
      // console.log("[AnvilTranslator] getAnvilFreeSpinsAdded - ", slotData.freeSpinsAdded)
      return slotData.freeSpinsAdded;
    }

    /**
     * Gets the current purchase option index from bet settings.
     * @returns The current purchase option index, or 0 if not set.
     */
    private getCurrentPurchaseOptionIndex(): number {
      const currentBet = ASFClient.getBetSettings(this._currentOfferId);
      return currentBet !== undefined ? currentBet.purchaseOptionIndex : 0;
    }

    /**
     * Returns Free Spins info for the specified property and state.
     * @param propertyName The property name to retrieve (FREE_SPINS_AWARDED or FREE_SPINS_REMAINING).
     * @param state The game state to return Free Spins info from.
     * @returns Free Spins specific data.
     */
    protected getFreeSpinsInfo<T>(propertyName: string, state?: string): T {
      let value: any;
      const slotData = ASFClient.getContainer<AnvilSlotResult>(
        ASFCollection.SLOT_RESULTS
      );

      if (this.isFreeSpinsMode(slotData)) {
        const stage = this.getStageForFreeSpins(slotData, state);
        value = this.getFreeSpinsValue(propertyName, stage, slotData);
      }

      // console.log("[AnvilTranslator] getFreeSpinsInfo - ", propertyName, value)

      return value as T;
    }

    /**
     * Checks if the game is currently in free spins mode.
     * @param slotData The current slot data.
     * @returns True if in free spins mode, false otherwise.
     */
    private isFreeSpinsMode(slotData: AnvilSlotResult): boolean {
      return (
        slotData !== undefined &&
        slotData.slotState !== ASFSlotState.NORMAL_SPINMODE
      );
    }

    /**
     * Gets the appropriate stage for free spins information.
     * @param slotData The current slot data.
     * @param state The requested state.
     * @returns The stage containing free spins information.
     */
    private getStageForFreeSpins(
      slotData: AnvilSlotResult,
      state?: string
    ): AnvilSlotStage {
      // console.log(
      //   "[AnvilTranslator] getStageForFreeSpins.slotData - ",
      //   slotData
      // );

      // console.log("[AnvilTranslator] getStageForFreeSpins.state - ", state);

      const stageName = this.resolveFreeSpinStageName(slotData, state);

      // console.log("[AnvilTranslator] getStageForFreeSpins - ", stageName);
      return slotData.stages[stageName];
    }

    /**
     * Determines the correct stage name to inspect for free-spins metadata.
     * Prioritises FreeSpinsChoice when present so that purchase flows
     * retrieve awarded/remaining spins before the actual FreeSpins stage starts.
     */
    private resolveFreeSpinStageName(
      slotData: AnvilSlotResult,
      requestedState?: string
    ): string {
      if (
        Zen.Utilities.exists(requestedState) &&
        requestedState in slotData.stages
      ) {
        return requestedState;
      }

      // During Feature Buy purchases the service reports currentStage=FreeSpins
      // but the awarded data sits on FreeSpinsChoice. Prefer that stage when available.
      if ("FreeSpinsChoice" in slotData.stages) {
        const choiceStage = slotData.stages["FreeSpinsChoice"];
        if (
          Zen.Utilities.exists(choiceStage?.freeSpinsAwarded) ||
          Zen.Utilities.exists(choiceStage?.freeSpinsRemaining)
        ) {
          return "FreeSpinsChoice";
        }
      }

      return slotData.currentStage;
    }

    /**
     * Gets the specific free spins value from the stage.
     * @param propertyName The property name to retrieve.
     * @param stage The stage containing the free spins data.
     * @returns The free spins value.
     */
    private getFreeSpinsValue(
      propertyName: string,
      stage: AnvilSlotStage,
      slotData: AnvilSlotResult
    ): any {
      // Helper to fall back to slot-level values if the stage does not carry the numbers yet.
      const readWithFallback = (
        stageValue: number | undefined,
        slotValue: number | undefined
      ): number | undefined => {
        if (Zen.Utilities.exists(stageValue) && stageValue > 0) {
          return stageValue;
        }
        return slotValue;
      };

      switch (propertyName) {
        case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
          return readWithFallback(stage?.freeSpinsAwarded, slotData.freeSpinsAwarded);
        case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
          return readWithFallback(stage?.freeSpinsRemaining, slotData.freeSpinsRemaining);
        default:
          return undefined;
      }
    }

    /**
     * Get a token ID value from the token collection.
     * In Anvil, this is a scalar value.
     * @param id The token ID to retrieve.
     * @returns The token value, or undefined if not found.
     */
    protected getToken(id: string): any {
      const tokenCollection = ASFClient.getContainer<AnvilTokenCollection>(
        ASFCollection.TOKEN_MANAGER
      );
      if (tokenCollection === undefined) {
        return undefined;
      }

      return this.findTokenValue(tokenCollection, id);
    }

    /**
     * Finds the token value in the token collection.
     * @param tokenCollection The token collection to search.
     * @param id The token ID to find.
     * @returns The token value, or undefined if not found.
     */
    private findTokenValue(
      tokenCollection: AnvilTokenCollection,
      id: string
    ): any {
      let token = tokenCollection.get(AnvilTokenType.DEFAULT, id);
      if (token === undefined) {
        token = tokenCollection.get(AnvilTokenType.IN_GAME_PROGRESS, id);
      }

      return token?.value;
    }

    /**
     * Gets the purchase options collection.
     * @returns The purchase options collection.
     */
    protected getPurchaseOptions(): Zen.Slots.IPurchaseOptionCollection {
      const purchaseOptions =
        ASFClient.getContainer<AnvilPurchaseObjectCollection>(
          ASFCollection.PURCHASE_OPTIONS
        );
      return purchaseOptions;
    }

    /**
     * Handles the purchase option change request.
     * @param purchaseOptionIndex The new purchase option index.
     * @returns True if the change was successful, false otherwise.
     */
    private doPurchaseOptionChange(purchaseOptionIndex: number): boolean {
      this.validatePurchaseOptionChange();

      const currentBet = this.getOrCreateCurrentBet();
      if (this.shouldUpdatePurchaseOption(currentBet, purchaseOptionIndex)) {
        this.updatePurchaseOption(currentBet, purchaseOptionIndex);
        return true;
      }

      return false;
    }

    /**
     * Validates that a purchase option change is allowed.
     * @throws Error if the change is not allowed.
     */
    private validatePurchaseOptionChange(): void {
      if (this._currentOfferId !== undefined) {
        throw new Error(
          "AnvilTranslator.doPurchaseOptionChange: Trying to change purchase options with active FreeGames"
        );
      }

      if (!this._config.featureInfo.hasPurchaseOptions) {
        throw new Error(
          "AnvilTranslator.doPurchaseOptionChange: Game does not support purchase options"
        );
      }
    }

    /**
     * Gets the current bet or creates a new one if it doesn't exist.
     * @returns The current bet object.
     */
    private getOrCreateCurrentBet(): ASFBet {
      let currentBet: ASFBet = ASFClient.getBetSettings(this._currentOfferId);
      if (!currentBet) {
        currentBet = new ASFBet();
      }
      return currentBet;
    }

    /**
     * Checks if the purchase option should be updated.
     * @param currentBet The current bet object.
     * @param purchaseOptionIndex The new purchase option index.
     * @returns True if the purchase option should be updated, false otherwise.
     */
    private shouldUpdatePurchaseOption(
      currentBet: ASFBet,
      purchaseOptionIndex: number
    ): boolean {
      return (
        currentBet !== undefined &&
        currentBet.purchaseOptionIndex !== purchaseOptionIndex
      );
    }

    /**
     * Updates the purchase option and notifies the system of the change.
     * @param currentBet The current bet object to update.
     * @param purchaseOptionIndex The new purchase option index.
     */
    private updatePurchaseOption(
      currentBet: ASFBet,
      purchaseOptionIndex: number
    ): void {
      currentBet.purchaseOptionIndex = purchaseOptionIndex;
      this.updateBet(currentBet);
      Message.postPriority(
        Zen.Slots.FinancialMessage.SELECTED_PURCHASE_OPTION_CHANGED,
        currentBet
      );
    }
  }
}
