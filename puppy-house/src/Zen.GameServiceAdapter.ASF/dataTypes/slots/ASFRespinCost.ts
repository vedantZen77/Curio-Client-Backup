module Zen.GameServiceAdapter {

    /**
     * Container for the cost of a single reel respin
     */
    export class ASFRespinCost implements Zen.Slots.IRespinCost {

        /**
         * The ID of the reel
         */
        public id: string;

        /**
         * The reel mapping (binary string)
         */
        public reelMap: string;

        /**
         * The cost, in credits, of the respin
         */
        public cost: number;

        /**
         * Parse a raw packet
         * @param packetData The raw packet data
         */
        public parse( packetData: any ): void {
            this.id = String( packetData.attributes.reelId );
            this.reelMap = this.id;
            this.cost = parseInt( packetData.attributes.cost, 10 );
        }
    }
}