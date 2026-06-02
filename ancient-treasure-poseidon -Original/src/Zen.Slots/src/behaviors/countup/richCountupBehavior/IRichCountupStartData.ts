module Zen.Slots {

    /**
     * The data shape and constructor of an object that can be used as a userData or message parcel
     * generally for the purpose of triggering a RichCountupBehavior.
     */
    export interface IRichCountupStartData {

        /**
         * The currently active bet or wager
         */
        activeBet: number;

        /**
         * The total amount to countup to from 0.00
         */
        totalWin: number;

        /**
         * The value to begin counting up from.  Tiers are relative to the change from starting to final value
         */
        startingValue: number;
    }
}
