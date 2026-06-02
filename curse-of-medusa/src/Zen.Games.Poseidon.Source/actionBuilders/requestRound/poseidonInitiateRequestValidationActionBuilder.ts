module Game {

    /**
     * Game override of the InitiateRequestValidationActionBuilder, so we can provide a proper wager for purchaseFeatures
     */
    export class PoseidonInitiateRequestValidationActionBuilder extends Zen.Slots.InitiateRequestValidationActionBuilder {

        /**
         * Provides game override to derive requestType.  Necessary for purchaseFeatures
         */
        protected getRequestType(): string {
            const featureBuyIndex = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
            // console.log("[DEBUG] getRequestType - featureBuyIndex:", featureBuyIndex);
            if (featureBuyIndex !== undefined && featureBuyIndex < 2) {
                // console.log("[DEBUG] Returning REQUEST_PURCHASE");
                return Zen.Slots.Messages.REQUEST_PURCHASE;
            } else {
                // console.log("[DEBUG] Returning super.getRequestType()");
                return super.getRequestType();
            }
        }

        /**
         * Provides game override to derive wager.  Necessary for purchaseFeatures
         */
        protected getWager(): number {
            const featureBuyIndex = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
            // console.log("[DEBUG] getWager - featureBuyIndex:", featureBuyIndex);
            if (featureBuyIndex !== undefined && featureBuyIndex < 2) {
                const cost = this.getFeatureBuyCost(featureBuyIndex);
                // console.log("[DEBUG] Feature buy cost:", cost);
                return cost;
            } else {
                const wager = super.getWager();
                // console.log("[DEBUG] Normal wager:", wager);
                return wager;
            }
        }

        /**
         * Override to add actionVerb for feature buy requests
         */
        protected createGameplayRequest(): Zen.Slots.GameplayRequest {
            const request = super.createGameplayRequest();

            const featureBuyIndex = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
            // console.log("[DEBUG] createGameplayRequest - featureBuyIndex:", featureBuyIndex);

            if (featureBuyIndex !== undefined && featureBuyIndex < 2) {
                const purchaseOptions = Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
                    Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION
                );
                // console.log("[DEBUG] purchaseOptions:", purchaseOptions);

                const option = this.findPurchaseOptionById(purchaseOptions, featureBuyIndex);
                // console.log("[DEBUG] found option:", option);

                if (option) {
                    // Add actionVerb based on outcomeState
                    if (option.outcomeState === "FreeSpins") {
                        request.actionVerb = "FreeSpins";
                        // console.log("[DEBUG] Set actionVerb to FreeSpins");
                    } else if (option.outcomeState === "Bonus") {
                        request.actionVerb = "JackpotPick";
                        // console.log("[DEBUG] Set actionVerb to JackpotPick");
                    }
                }
            }

            // console.log("[DEBUG] Final request:", request);
            return request;
        }

        /**
         * Returns the total Feature Buy cost at a specified index
         * @param index Feature Buy index
         * @returns total cost of Feature Buy option
         */
        private getFeatureBuyCost(featureBuyIndex: number): number {
            const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>(Zen.Slots.BetData.CURRENT_BET);
            
            // Validate currentBet and betSize
            if (!Zen.Utilities.exists(currentBet)) {
                zenDiagnostics.error("getFeatureBuyCost: currentBet is null or undefined");
                throw new Error("Current bet data is not available");
            }
            
            if (!isFinite(currentBet.betSize) || currentBet.betSize < 0) {
                zenDiagnostics.error(`getFeatureBuyCost: Invalid currentBet.betSize: ${currentBet.betSize}. Must be finite and >= 0`);
                throw new Error(`Invalid bet size: ${currentBet.betSize}. Must be finite and >= 0`);
            }
            
            const multiplier = this.getFeatureBuyMultiplier(featureBuyIndex);
            
            // Validate multiplier
            if (!isFinite(multiplier) || multiplier < 0) {
                zenDiagnostics.error(`getFeatureBuyCost: Invalid multiplier: ${multiplier}. Must be finite and >= 0`);
                throw new Error(`Invalid feature buy multiplier: ${multiplier}. Must be finite and >= 0`);
            }
            
            // Cost = multiplier * current bet amount
            const purchaseCost = multiplier * currentBet.betSize;
            
            // Validate final cost
            if (!isFinite(purchaseCost) || purchaseCost < 0) {
                zenDiagnostics.error(`getFeatureBuyCost: Invalid calculated cost: ${purchaseCost}. Must be finite and >= 0`);
                throw new Error(`Invalid calculated feature buy cost: ${purchaseCost}. Must be finite and >= 0`);
            }

            return purchaseCost;
        }

        /**
         * Returns the total Feature Buy cost multiplier
         * @param index Feature Buy index
         * @returns Feature Buy cost multiplier value
         */
        private getFeatureBuyMultiplier(index: number): number {
            if (index === undefined || index === null || index >= 2) {
                return undefined;
            }
            const purchaseOptionCollection = Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
                Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION
            );

            if (!Zen.Utilities.exists(purchaseOptionCollection)) {
                zenDiagnostics.error("getFeatureBuyMultiplier: purchaseOptionCollection is null or undefined");
                return undefined;
            }

            // Fixed: Find option by ID instead of array index
            const purchaseOption = this.findPurchaseOptionById(purchaseOptionCollection, index);

            if (!Zen.Utilities.exists(purchaseOption)) {
                zenDiagnostics.error(`getFeatureBuyMultiplier: Purchase option with ID ${index} not found`);
                return undefined;
            }

            // Validate multiplier from purchase option
            if (!isFinite(purchaseOption.multiplier) || purchaseOption.multiplier < 0) {
                zenDiagnostics.error(`getFeatureBuyMultiplier: Invalid multiplier in purchase option: ${purchaseOption.multiplier}. Must be finite and >= 0`);
                return undefined;
            }

            // Return just the multiplier (cost calculation will be done elsewhere)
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
    }
}