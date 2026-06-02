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
        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param response The packet response
         */
        public parse(config: ASFConfiguration, bet: ASFBet, response: any): void {
            this.parseReelLockingInfo(response);
            if (response.ReelLocking && this.reelLockingAllowed) {
                this.parseRespinCosts(response);
            } else {
                this.resetRespinData();
            }
        }

        /**
         * Parses reel locking information from the response.
         */
        private parseReelLockingInfo(response: any): void {
            if (response.Game) {
                this.reelLockingAllowed = Boolean(response.Game.attributes.reelLockingAllowed);
                if (response.Game.attributes.reelsLocked) {
                    this.reelsLockedId = String(response.Game.attributes.reelsLocked);
                } else {
                    this.reelsLockedId = undefined;
                }
            } else {
                this.reelLockingAllowed = false;
            }
        }

        /**
         * Parses respin costs and builds the respin cost map.
         */
        private parseRespinCosts(response: any): void {
            let reelInfo: any = response.ReelLocking;
            if (Utilities.exists(reelInfo) && Utilities.exists(reelInfo.Lock)) {
                if (reelInfo.Lock.length === undefined) {
                    reelInfo.Lock = [reelInfo.Lock];
                }
                this.respinCosts = [];
                this.respinCostMap = {};
                for (let costItem of reelInfo.Lock) {
                    let cost = new AnvilRespinCost();
                    cost.parse(costItem);
                    this.respinCosts.push(cost);
                    this.respinCostMap[cost.id] = cost;
                }
                // If the locked ID is not in the cost map, clear it
                if ((this.reelsLockedId !== undefined) && (this.respinCostMap[this.reelsLockedId] === undefined)) {
                    this.reelsLockedId = undefined;
                }
                // If no costs, reset all
                if (this.respinCosts.length === 0) {
                    this.resetRespinData();
                }
            }
        }

        /**
         * Resets respin-related data to undefined.
         */
        private resetRespinData(): void {
            this.reelsLockedId = undefined;
            this.respinCosts = undefined;
            this.respinCostMap = undefined;
        }
    }
}