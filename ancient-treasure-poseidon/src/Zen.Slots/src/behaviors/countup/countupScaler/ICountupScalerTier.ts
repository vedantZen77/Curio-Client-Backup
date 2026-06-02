module Zen.Slots {

    /**
     * Represents the configuration options for a single tier of rich countup.
     */
    export interface ICountupScalerTier {

        /**
         * The multiple of the bet that defines the tier
         */
        betMultiplier: number;

        /**
         * The target scale for this tier
         */
        scale: number;

        /**
         * The messages that should be posted when this tier is hit.
         */
        onHitMessages?: Zen.IMessagePackage[];
    }
}