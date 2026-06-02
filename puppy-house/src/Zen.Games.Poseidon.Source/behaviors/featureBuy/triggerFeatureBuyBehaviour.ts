module Game {
  /**
   * Set the current feature buy option based off message parcel.
   * Then trigger a spin request to fulfill the purchase.
   */
  export class TriggerFeatureBuyBehavior extends Zen.TriggerOnMessageBehavior {
    /**
     * Reference to the typed configuration.
     */
    protected _config: TriggerFeatureBuyBehaviorConfig;

    /**
     * Set the SELECTED_FEATURE_BUY_OPTION data key to the configured index, then trigger a spin to execute the purchase.
     * @param userData (NOT USED) The user data which can be passed along with the trigger event.
     * NOTE: Consider using the incoming parameter for index instead of config. But the UI Controls do not send parcel information yet.
     */
    public trigger(userData?: number): void {
      // console.log("[DEBUG] TriggerFeatureBuyBehavior.trigger called");
      // console.log("[DEBUG] _config.purchaseIndex:", this._config.purchaseIndex);

      const gameState = Zen.DataManager.getValue<GameStates>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      // console.log("[DEBUG] TriggerFeatureBuyBehavior - Current game state:", gameState);
      // console.log("[DEBUG] TriggerFeatureBuyBehavior - Purchase index:", this._config.purchaseIndex);

      // Allow feature buy in base game states and all complete states that return to base game
      const allowedStates: GameStates[] = [
        GameStates.BASE_GAME,
        GameStates.BONUS_COMPLETE_BASE_GAME,
        GameStates.FREE_SPINS_COMPLETE,
        GameStates.SUPER_FREE_SPINS_COMPLETE,
        GameStates.MAX_FREE_SPINS_COMPLETE,
      ];

      let isAllowedState = false;
      for (let i = 0; i < allowedStates.length; i++) {
        if (allowedStates[i] === gameState) {
          isAllowedState = true;
          break;
        }
      }

      if (!isAllowedState) {
        console.error(
          `[DEBUG] TriggerFeatureBuyBehavior - State check failed. Current state: ${gameState}, Allowed states:`,
          allowedStates
        );
        zenDiagnostics.error(
          `TriggerFeatureBuyBehavior can only be triggered in Base Game. Current state: ${gameState}`
        );
        return;
      }

      // SECURITY FIX: Validate feature buy availability before proceeding
      if (!GameUtilities.isFeatureBuyAvailable()) {
        zenDiagnostics.error(
          "TriggerFeatureBuyBehavior: Feature buy is not available in current environment"
        );
        return;
      }

      // SECURITY FIX: Validate specific purchase index availability
      const isPurchaseIndexAvailable = Zen.DataManager.getValue<boolean>(
        Zen.Slots.PurchaseData.IS_PURCHASE_INDEX_AVAILABLE,
        this._config.purchaseIndex
      );

      if (!isPurchaseIndexAvailable) {
        zenDiagnostics.error(
          `TriggerFeatureBuyBehavior: Purchase option with index ${this._config.purchaseIndex} is not available`
        );
        return;
      }

      // SECURITY FIX: Validate sufficient balance before setting selection
      const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>(Zen.Slots.BetData.CURRENT_BET);
      const balance = Zen.DataManager.getValue<number>(Zen.Slots.FinancialData.BALANCE);

      if (!Zen.Utilities.exists(currentBet)) {
        zenDiagnostics.error("TriggerFeatureBuyBehavior: Current bet data is not available");
        return;
      }

      // SECURITY FIX: Add explicit balance validation
      if (!isFinite(balance) || balance < 0) {
        zenDiagnostics.error(`TriggerFeatureBuyBehavior: Invalid balance: ${balance}. Must be finite and >= 0`);
        return;
      }

      // Calculate feature buy cost using the same logic as the validation action builder
      const featureBuyCost = this.calculateFeatureBuyCost(this._config.purchaseIndex, currentBet);

      if (featureBuyCost === undefined || !isFinite(featureBuyCost) || featureBuyCost < 0) {
        zenDiagnostics.error(
          `TriggerFeatureBuyBehavior: Invalid feature buy cost calculated: ${featureBuyCost}`
        );
        return;
      }

      // SECURITY FIX: Explicit balance check (>= computed cost) before issuing REQUEST_PURCHASE
      if (balance < featureBuyCost) {
        zenDiagnostics.error(
          `TriggerFeatureBuyBehavior: Insufficient balance for feature buy. Required: ${featureBuyCost}, Available: ${balance}`
        );
        return;
      }

      // console.log("[DEBUG] Setting SELECTED_FEATURE_BUY_OPTION to:", this._config.purchaseIndex);
      Zen.DataManager.setValue(
        Game.General.Data.SELECTED_FEATURE_BUY_OPTION,
        this._config.purchaseIndex
      );

      // Verify it was set
      const setValue = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
      // console.log("[DEBUG] SELECTED_FEATURE_BUY_OPTION after setting:", setValue);

      Zen.Message.postPriority(
        Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS
      );
      // Ensure the confirmation/menu is closed before starting the transition/purchase
      Zen.Message.postPriority("Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU");
      // Keep the existing fade + start messages
      Zen.Message.postPriority(Game.FeatureBuy.Operations.DO_FADE_OUT_FEATURE_BUY_BUTTON);
      Zen.Message.postPriority(Zen.Slots.Messages.GAME_START_ROUND);

      // Custom Message for Analytics
      Zen.Message.postPriority(Zen.ClientServiceMessage.FEATURE_BUY_TRIGGERED);
      // console.log("[Debug] Feature Buy Triggered posted from triggerFeatureBuyBehaviour.ts!")
      // console.log("[DEBUG] Posted GAME_START_ROUND message");
    }

    /**
     * Calculate feature buy cost using the same logic as PoseidonInitiateRequestValidationActionBuilder
     * @param featureBuyIndex The feature buy index
     * @param currentBet The current bet data
     * @returns The calculated cost or undefined if invalid
     */
    private calculateFeatureBuyCost(featureBuyIndex: number, currentBet: Zen.Slots.IBetData): number | undefined {
      try {
        const multiplier = this.getFeatureBuyMultiplier(featureBuyIndex);

        if (!isFinite(multiplier) || multiplier < 0) {
          zenDiagnostics.error(`calculateFeatureBuyCost: Invalid multiplier: ${multiplier}. Must be finite and >= 0`);
          return undefined;
        }

        if (!isFinite(currentBet.betSize) || currentBet.betSize < 0) {
          zenDiagnostics.error(`calculateFeatureBuyCost: Invalid currentBet.betSize: ${currentBet.betSize}. Must be finite and >= 0`);
          return undefined;
        }

        const purchaseCost = multiplier * currentBet.betSize;

        if (!isFinite(purchaseCost) || purchaseCost < 0) {
          zenDiagnostics.error(`calculateFeatureBuyCost: Invalid calculated cost: ${purchaseCost}. Must be finite and >= 0`);
          return undefined;
        }

        return purchaseCost;
      } catch (error) {
        zenDiagnostics.error(`calculateFeatureBuyCost: Error calculating cost: ${error}`);
        return undefined;
      }
    }

    /**
     * Get feature buy multiplier for the given index
     * @param index Feature Buy index
     * @returns Feature Buy cost multiplier value
     */
    private getFeatureBuyMultiplier(index: number): number {
      const purchaseOptionCollection = Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
        Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION
      );

      if (!Zen.Utilities.exists(purchaseOptionCollection)) {
        zenDiagnostics.error("getFeatureBuyMultiplier: purchaseOptionCollection is null or undefined");
        return undefined;
      }

      const purchaseOption = this.findPurchaseOptionById(purchaseOptionCollection, index);

      if (!Zen.Utilities.exists(purchaseOption)) {
        zenDiagnostics.error(`getFeatureBuyMultiplier: Purchase option with ID ${index} not found`);
        return undefined;
      }

      return purchaseOption.multiplier;
    }

    /**
     * Find purchase option by ID
     */
    private findPurchaseOptionById(purchaseOptions: Zen.Slots.IPurchaseOptionCollection, id: number): Zen.Slots.IPurchaseOption {
      if (!purchaseOptions || !purchaseOptions.options) {
        return undefined;
      }

      for (const optionKey in purchaseOptions.options) {
        if (!purchaseOptions.options.hasOwnProperty(optionKey)) {
          continue;
        }
        const option = purchaseOptions.options[optionKey];
        if (option.id === id) {
          return option;
        }
      }
      return undefined;
    }

    /**
     * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
     */
    public clone(): TriggerFeatureBuyBehavior {
      return new TriggerFeatureBuyBehavior(this._config);
    }
  }
}
