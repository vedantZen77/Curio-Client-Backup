module Zen.GameServiceAdapter {

    /**
     * Container for the cost of a ReelBet respin
     */
    export class AnvilRespinCost extends ASFRespinCost {

        /**
         * Parse a raw packet
         * @param packetData The raw packet data
         */
        public parse( packetData: any ): void {
            this.id = String( packetData.attributes.id );

            if ( Utilities.exists( packetData.attributes.reels ) ) {
                this.reelMap = String( packetData.attributes.reels );
            } else {
                this.reelMap = this.id;
            }

            this.cost = parseInt( packetData.attributes.cost, 10 );
        }
    }
}