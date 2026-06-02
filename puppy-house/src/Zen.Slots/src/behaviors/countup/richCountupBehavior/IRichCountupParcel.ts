module Zen.Slots {

    /**
     * Represents the data which is sent out by the rich countup behavior as the parcel to any of its messages.
     */
    export interface IRichCountupParcel {

        /**
         * The name of the rich count-up behavior which sent out this parcel. Useful if there are potentially multiple
         * rich count-ups operating so external sources (such as parcel condition behaviors) can check the sender.
         */
        behaviorName: string;

        /**
         * The bet that was active at the time the countup started.
         */
        activeBet: number;

        /**
         * The total amount won which this countup is displaying.
         */
        totalWin: number;

        /**
         * The highest configured countup tier which was hit by the total win as a multiple of the active bet.
         */
        highestTier: RichCountupTierConfig;

        /**
         * The 0-based index of the highestTier Config that was sent above, or undefined if no tiers are hit
         * NOTE: virtual tiers are not included when calculating the index
         */
        highestTierIndex: number;

        /**
         * (Optional) Duration value used for count up text tween
         */
        textScaleDuration?: number;
    }
}