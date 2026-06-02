module Zen.Slots {

    /**
     * Interface for bet information
     */
    export interface IBetData {

        /**
         * The bet's coin size
         */
        readonly coinSize: number;

        /**
         * The bet's number of coins
         */
        readonly numCoins: number;

        /**
         * The bet's number of paylines
         */
        readonly paylines: number;

        /**
         * The cost of all the active paylines
         */
        readonly paylineCost: number;

        /**
         * The bet size
         */
        readonly betSize: number;

        /**
         * The side bet
         */
        readonly sideBet?: number;

        /**
         * The index of the purchase option selected.
         * undefined means no offer active
         */
        readonly purchaseOptionIndex?: number;

        /**
         * The action verb of the bet
         */
        readonly actionVerb?: string;
    }
}