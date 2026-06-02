module Zen.GameServiceAdapter {

    /**
     * Container for ReelBet respin costs
     */
    export class AnvilRespinInformation extends ASFRespinInformation implements IASFDataContainer {

        /**
         * TRUE if reel locking is allowed for the next spin
         */
        public reelLockingAllowed: boolean;

        /**
         * The ID of the reels that were locked in the previous spin
         */
        public reelsLockedId: string;

        /**
         * Dictionary map of respin costs to IDs
         */
        public respinCostMap: Dictionary<Zen.Slots.IRespinCost>;

        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param response The packet response
         */
        public parse( config: ASFConfiguration, bet: ASFBet, response: any ): void {

            if ( response.Game ) {
                this.reelLockingAllowed = Boolean( response.Game.attributes.reelLockingAllowed );
                if ( response.Game.attributes.reelsLocked ) {
                    this.reelsLockedId = String( response.Game.attributes.reelsLocked );
                } else {
                    this.reelsLockedId = undefined;
                }
            } else {
                this.reelLockingAllowed = false;
            }

            if ( response.ReelLocking && this.reelLockingAllowed ) {
                let reelInfo: any = response.ReelLocking;

                if (
                    Utilities.exists( reelInfo ) &&
                    Utilities.exists( reelInfo.Lock )
                ) {
                    if ( reelInfo.Lock.length === undefined ) {
                        reelInfo.Lock = [reelInfo.Lock];
                    }

                    this.respinCosts = [];
                    this.respinCostMap = {};

                    for ( let costItem of reelInfo.Lock ) {
                        let cost = new AnvilRespinCost();
                        cost.parse( costItem );

                        this.respinCosts.push( cost );
                        this.respinCostMap[cost.id] = cost;
                    }

                    if ( ( this.reelsLockedId !== undefined ) && ( this.respinCostMap[this.reelsLockedId] === undefined ) ) {
                        this.reelsLockedId = undefined;
                    }

                    if ( this.respinCosts.length === 0 ) {
                        this.reelsLockedId = undefined;
                        this.respinCosts = undefined;
                        this.respinCostMap = undefined;
                    }
                }
            } else {
                this.reelsLockedId = undefined;
                this.respinCosts = undefined;
                this.respinCostMap = undefined;
            }
        }
    }
}