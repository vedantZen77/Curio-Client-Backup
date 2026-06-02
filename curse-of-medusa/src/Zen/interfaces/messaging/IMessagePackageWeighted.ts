module Zen {

    /**
     * Adds a weight parameter to a message package
     * Used by MessageBagBehavior
     */
    export interface IMessagePackageWeightedConfig extends IMessagePackage {

        /**
         * How heavily to weight selecting this message over other messages in the message bag
         */
        weight: number;
    }

    /**
     * Adds the threshold parameter to a message package based on calculations from the raw IMessagePackageWeightedConfig.
     * Used by MessageBagBehavior
     */
    export interface IMessagePackageWeighted extends IMessagePackage {

        /**
         * When the random value is greater than the threshold, this item is selected
         */
        threshold: number;
    }
}