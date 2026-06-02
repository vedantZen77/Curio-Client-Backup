/// <reference path="ASFProgressiveWin.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a progressive jackpot win in free games
     */
    export class ASFProgressiveFGWin extends ASFProgressiveWin {

        /**
         * The offer ID of the free game offer
         */
        protected _offerId: string;

        /**
         * The instance ID of the free game offer
         */
        protected _instanceId: string;

        /**
         * The complete id of the offer (offerId & instanceId)
         */
        public get freeGameOfferId(): string {
            return this._offerId + "-" + this._instanceId;
        }

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, packetData: any ): void {
            super.parse( config, packetData );

            this._offerId = String( packetData.attributes.offerId );
            this._instanceId = String( packetData.attributes.instanceId );
        }
    }
}