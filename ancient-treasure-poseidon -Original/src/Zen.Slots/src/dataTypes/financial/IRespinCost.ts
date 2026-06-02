module Zen.Slots {

    /**
     * Container for the cost of a single reel respin
     */
    export interface IRespinCost {

        /**
         * The ID of the reel
         */
        readonly id: string;

        /**
         * The reel mapping, used to identify what this respin cost represents
         * In a Recode game, this is the binary representation of the locked reels (i.e.: "01000" to lock 2nd reel)
         * In an ASF game, this matches the "id" field
         */
        readonly reelMap: string;

        /**
         * The cost, in credits, of the respin
         */
        readonly cost: number;
    }
}
