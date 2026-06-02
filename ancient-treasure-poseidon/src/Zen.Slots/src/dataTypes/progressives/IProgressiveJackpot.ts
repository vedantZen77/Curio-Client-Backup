module Zen.Slots {

    /**
     * Container for a single progressive jackpot information
     */
    export interface IProgressiveJackpot {

        /**
         * The jackpot's unique ID
         */
        readonly uniqueId: string;

        /**
         * The chip size on which the jackpot is based
         */
        readonly chipSize: number;

        /**
         * The current amount of the jackpot
         */
        readonly amount: number;

        /**
         * The starting amount of the jackpot
         */
        readonly startAmount: number;

        /**
         * TRUE if the user can play the jackpot
         */
        readonly userCanPlay: boolean;

        /**
         * TRUE if this jackpot has been awarded to any user since the last update
         */
        readonly hasBeenAwarded: boolean;

        /**
         * TRUE if this jackpot has been awarded to a different user since the last update
         */
        readonly wasAwardedExternally: boolean;
    }
}