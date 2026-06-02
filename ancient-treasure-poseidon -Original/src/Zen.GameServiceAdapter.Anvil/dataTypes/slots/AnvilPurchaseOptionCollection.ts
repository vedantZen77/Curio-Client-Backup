/// <reference path="AnvilPurchaseOption.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of token managers
     */
    export class AnvilPurchaseObjectCollection implements ICollectionObject, Zen.Slots.IPurchaseOptionCollection {

        /**
         * The server responses unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.PURCHASE_OPTIONS;

        /**
         * The dictionary of purchase options
         */
        public options: NumericDictionary<AnvilPurchaseOption> = {};

        /**
         * The max cost for any purchase option
         */
        public maxCost: number;

        /**
         * Parse the token manager data
         * @param config The service configuration
         * @param packetData The purchase option data from the packet
         */
        public parse( config: ASFConfiguration, packetData: any ): void {

            if ( Zen.Utilities.exists( packetData.attributes.maxCost ) ) {
                this.maxCost = parseInt( packetData.attributes.maxCost, 10 );
            }

            for ( const optionData of Zen.ArrayUtilities.wrapAsArray( packetData.Option ) ) {
                let option = new AnvilPurchaseOption();
                option.parse( optionData );
                this.options[option.id] = option;
            }
        }
    }
}