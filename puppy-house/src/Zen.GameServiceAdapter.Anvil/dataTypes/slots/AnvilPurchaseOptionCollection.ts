/// <reference path="AnvilPurchaseOption.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of token managers
     */
    export class AnvilPurchaseObjectCollection implements ICollectionObject, Zen.Slots.IPurchaseOptionCollection {

        /**
         * The unique package ID for the purchase options collection, as provided by the server response.
         */
        public readonly id: ASFCollection = ASFCollection.PURCHASE_OPTIONS;

        /**
         * Dictionary of all available purchase options, keyed by their unique ID.
         */
        public options: NumericDictionary<AnvilPurchaseOption> = {};

        /**
         * The maximum cost allowed for any purchase option in this collection.
         */
        public maxCost: number;

        /**
     * Parse the purchase option collection data from the packet and populate the options dictionary.
     * @param config The ASF service configuration
     * @param packetData The purchase option data from the packet
     */
        public parse(config: ASFConfiguration, packetData: any): void {
            // Parse the maximum cost for any purchase option, if present
            if (Zen.Utilities.exists(packetData.attributes?.maxCost)) {
                const parsedMaxCost = parseInt(packetData.attributes.maxCost, 10);
                if (!isNaN(parsedMaxCost) && parsedMaxCost >= 0) {
                    this.maxCost = parsedMaxCost;
                } else {
                    zenDiagnostics.warn(
                        "[AnvilPurchaseObjectCollection] Invalid maxCost received:",
                        packetData.attributes.maxCost
                    );
                    this.maxCost = undefined;
                }
            } else {
                this.maxCost = undefined;
            }

            // Parse each purchase option and add to the options dictionary
            for (const optionData of Zen.ArrayUtilities.wrapAsArray(
                packetData.Option
            )) {
                let option = new AnvilPurchaseOption();
                option.parse(optionData);
                this.options[option.id] = option;

            }
        }
    }
}