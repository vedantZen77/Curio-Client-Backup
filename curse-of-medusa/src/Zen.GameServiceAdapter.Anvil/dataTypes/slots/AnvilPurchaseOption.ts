module Zen.GameServiceAdapter {

    /**
     * A single purchase option
     */
    export class AnvilPurchaseOption implements Zen.Slots.IPurchaseOption {

        /**
         * The unique identifier for the purchase option.
         */
        public id: number;

        /**
         * The display name of the purchase option.
         */
        public name: string;

        /**
         * The multiplier value applied to this option.
         */
        public multiplier: number;

        /**
         * Flag indicating whether to ignore the maxCost value from the overall collection.
         */
        public ignoreMaxCost: number;

        /**
         * The outcome state for this purchase option.
         */
        public outcomeState: string;

        /**
         * Parse the purchase option data from the packet.
         * @param packetData The purchase option data from the packet
         */
        public parse( packetData: any ): void {
            // Parse the unique identifier from attributes
            this.id = parseInt( packetData.attributes.id, 10 );
            
            // Parse the display name from attributes
            this.name = String( packetData.attributes.name );

            // Parse the multiplier value from attributes
            this.multiplier = parseFloat( packetData.attributes.multiplier );

            // Parse the ignoreMaxCost flag from attributes
            // Try both spellings for backward compatibility (igmoreMaxCost was a typo in older versions)
            this.ignoreMaxCost = parseInt( 
                packetData.attributes.ignoreMaxCost || packetData.attributes.igmoreMaxCost || "0", 
                10 
            );

            // Set default outcome state since it's not in the server response
            // Determine based on the option name: if it contains "FreeSpins", set to "FreeSpins", otherwise "Bonus"
            // Note: Must match "FreeSpins" (plural) to match action builder expectations
            this.outcomeState = this.name.indexOf("FreeSpins") !== -1 ? "FreeSpins" : "Bonus";
        }
    }
}