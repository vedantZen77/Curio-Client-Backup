module Game {

    /**
     * The base game implementation to handle issuing the correct type of server request.
     */
    export class BaseGameSendServerRequestActionBuilder extends Zen.BaseActionBuilder {

        private _requestType: string;
        private _context: any; // Using any for now, can be refined later

        /**
         * Creates new instance of this class.
         */
        public constructor(context: any) {
            super();
            this._context = context;
            this._requestType = Zen.Slots.Messages.REQUEST_SPIN;
        }

        /**
         * The build operations to perform when the build conditions pass on execute.
         */
        public buildOnConditionsPass(): void {

            const featureBuyIndex = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
            // console.log("[DEBUG] BaseGameSendServerRequestActionBuilder - featureBuyIndex:", featureBuyIndex);

            // Send server request with proper requestType
            if (featureBuyIndex !== undefined) {
                if (featureBuyIndex >= 2) {
                    this.clearFeatureBuySelection();
                    return;
                }
                // console.log("[DEBUG] Processing feature buy request");

                const purchaseOptions = Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
                    Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION
                );
                // console.log("[DEBUG] purchaseOptions:", purchaseOptions);

                // Fixed: Find option by ID instead of array index
                const option = this.findPurchaseOptionById(purchaseOptions, featureBuyIndex);
                // console.log("[DEBUG] found option:", option);

                if (!option) {
                    zenDiagnostics.error(`Purchase option with ID ${featureBuyIndex} not found`);
                    
                    // SECURITY FIX: Clear selection on all exit paths to prevent subsequent flow misbehavior
                    this.clearFeatureBuySelection();
                    
                    // Show user error and abort the request
                    this.put(new Zen.MessagePostAction(Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true));
                    this.put(new Zen.MessagePostAction(Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true));
                    return;
                }

                // Get current bet data
                const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>(Zen.Slots.BetData.CURRENT_BET);
                // console.log("[DEBUG] currentBet:", currentBet);

                // SECURITY FIX: Add explicit balance check before issuing REQUEST_PURCHASE
                if (!Zen.Utilities.exists(currentBet)) {
                    zenDiagnostics.error("BaseGameSendServerRequestActionBuilder: Current bet data is not available");
                    this.clearFeatureBuySelection();
                    this.put(new Zen.MessagePostAction(Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true));
                    this.put(new Zen.MessagePostAction(Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true));
                    return;
                }

                // Calculate the exact feature buy cost
                const featureBuyCost = this.calculateFeatureBuyCost(featureBuyIndex, currentBet);
                
                if (featureBuyCost === undefined || !isFinite(featureBuyCost) || featureBuyCost < 0) {
                    zenDiagnostics.error(`BaseGameSendServerRequestActionBuilder: Invalid feature buy cost calculated: ${featureBuyCost}`);
                    this.clearFeatureBuySelection();
                    this.put(new Zen.MessagePostAction(Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true));
                    this.put(new Zen.MessagePostAction(Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true));
                    return;
                }

                // Get current balance and validate sufficient funds
                const balance = Zen.DataManager.getValue<number>(Zen.Slots.FinancialData.BALANCE);
                
                if (!isFinite(balance) || balance < 0) {
                    zenDiagnostics.error(`BaseGameSendServerRequestActionBuilder: Invalid balance: ${balance}. Must be finite and >= 0`);
                    this.clearFeatureBuySelection();
                    this.put(new Zen.MessagePostAction(Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true));
                    this.put(new Zen.MessagePostAction(Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true));
                    return;
                }

                if (balance < featureBuyCost) {
                    zenDiagnostics.error(`BaseGameSendServerRequestActionBuilder: Insufficient balance for feature buy. Required: ${featureBuyCost}, Available: ${balance}`);
                    this.clearFeatureBuySelection();
                    this.put(new Zen.MessagePostAction(Zen.Slots.GameplayMessage.ON_ACTION_DENIED, undefined, true));
                    this.put(new Zen.MessagePostAction(Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR, undefined, true));
                    return;
                }

                // The AnvilSlotHandler expects just the ID in requestData
                // console.log("[DEBUG] Using featureBuyIndex as requestData:", featureBuyIndex);

                // Use ServerRequestAction with REQUEST_PURCHASE and just the ID
                this.put(new Zen.ServerRequestAction(Zen.Slots.Messages.REQUEST_PURCHASE, featureBuyIndex));

                // Clear the feature buy option immediately after sending the request
                Zen.DataManager.setValue(Game.General.Data.SELECTED_FEATURE_BUY_OPTION, undefined);
                // console.log("[DEBUG] Cleared SELECTED_FEATURE_BUY_OPTION after sending request");

                // console.log("[DEBUG] Feature buy ServerRequestAction added to queue");
            } else {
                // console.log("[DEBUG] Processing normal spin request");
                // Send the A/B test information with the request.
                let requestData = {
                    // Removed MAPPED_EXPERIMENT_INDEX as it doesn't exist in current engine
                    // abIndex: Zen.DataManager.getValue<number>( General.Data.MAPPED_EXPERIMENT_INDEX )
                };

                // Send server request with proper requestType.
                this.put(new Zen.ServerRequestAction(this._requestType, requestData));
            }
        }

        /**
         * SECURITY FIX: Clear feature buy selection and reset UI state on error
         */
        private clearFeatureBuySelection(): void {
            try {
                // Clear the feature buy selection
                Zen.DataManager.setValue(Game.General.Data.SELECTED_FEATURE_BUY_OPTION, undefined);
                
                // Re-enable console controls since the request failed
                this.put(new Zen.MessagePostAction(Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS, undefined, true));
                
                // Clear any pending balance adjustments
                Zen.DataManager.setValue("Game.PendingBalanceAdjustment", undefined);
                
                zenDiagnostics.info("BaseGameSendServerRequestActionBuilder: Cleared feature buy selection due to error");
            } catch (error) {
                zenDiagnostics.error(`BaseGameSendServerRequestActionBuilder: Error clearing feature buy selection: ${error}`);
            }
        }

        /**
         * SECURITY FIX: Calculate feature buy cost with validation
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
         * Cleans up resources held by this action builder.
         */
        public destroy(): void {
            super.destroy();
            this._context = undefined;
        }
    }
}