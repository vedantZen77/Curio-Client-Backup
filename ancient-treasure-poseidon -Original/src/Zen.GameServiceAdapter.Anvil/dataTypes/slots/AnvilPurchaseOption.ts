module Zen.GameServiceAdapter {

    /**
     * A single purchase option
     */
    export class AnvilPurchaseOption implements Zen.Slots.IPurchaseOption {

        /**
         * The unique identifier for the option
         */
        public id: number;

        /**
         * The unique name of the option
         */
        public name: string;

        /**
         * The multiplier to be applied for this option
         */
        public multiplier: number;

        /**
         * Flag to ignore the maxCost that was passed in with the overall collection
         */
        public ignoreMaxCost: number;

        /**
         * Parse the purchase option data
         * @param packetData The purchase option data from the packet
         */
        public parse( packetData: any ): void {

            this.id = parseInt( packetData.attributes.id, 10 );
            this.name = String( packetData.attributes.name );

            if ( Utilities.exists( packetData.attributes.multiplier ) ) {
                this.multiplier = parseFloat( packetData.attributes.multiplier );
            }

            // yes... it's spelled incorrectly, so check for that, and also check
            // for the correct spelling in case they ever fix it
            if ( Utilities.exists( packetData.attributes.igmoreMaxCost ) ) {
                this.ignoreMaxCost = parseInt( packetData.attributes.igmoreMaxCost, 10 );
            } else if ( Utilities.exists( packetData.attributes.ignoreMaxCost ) ) {
                this.ignoreMaxCost = parseInt( packetData.attributes.ignoreMaxCost, 10 );
            }
        }
    }
}