/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../enums/ASFCollections.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for ReelBet respin costs
     */
    export class ASFRespinInformation implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.RESPIN_INFO;

        /**
         * The ID of last reel that was respun
         */
        public lastRespinId: string;

        /**
         * The cost of single reel respins
         */
        public respinCosts?: ASFRespinCost[];

        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param response The packet response
         */
        public parse( config: ASFConfiguration, bet: ASFBet, response: any ): void {

            if ( response.Slot ) {
                let slotResponse: any = response.Slot;

                // WARNING: ASF only supports single reel respins!
                if ( config.featureInfo.reelBetMode === ASFReelBetMode.RESPIN ) {
                    if ( Utilities.exists( slotResponse.Respin ) ) {
                        if (
                            Utilities.exists( slotResponse.Respin.NextSpinCosts ) &&
                            Utilities.exists( slotResponse.Respin.NextSpinCosts.NextSpinCost )
                        ) {
                            let costs = slotResponse.Respin.NextSpinCosts;

                            if ( costs.NextSpinCost.length === undefined ) {
                                costs.NextSpinCost = [costs.NextSpinCost];
                            }

                            this.respinCosts = [];
                            for ( let costItem of costs.NextSpinCost ) {
                                let cost = new ASFRespinCost();
                                cost.parse( costItem );
                                this.respinCosts.push( cost );
                            }

                            if ( this.respinCosts.length === 0 ) {
                                this.respinCosts = undefined;
                            }
                        }

                        if (
                            Utilities.exists( slotResponse.Respin.attributes ) &&
                            Utilities.exists( slotResponse.Respin.attributes.respunReels ) &&
                            ( String( slotResponse.Respin.attributes.respunReels ) !== "-1" )
                        ) {
                            this.lastRespinId = String( slotResponse.Respin.attributes.respunReels );
                        }
                    }
                }
            }
        }
    }
}