module Zen.Slots {

    /**
     * Container for a progressive jackpot win
     */
    export interface IProgressiveWin {

        /**
         * The jackpot's unique ID
         */
        readonly uniqueId: string;

        /**
         * (Optional) The jackpot win's free games offer ID. This is in the "[Offer]-[Instance]" format.
         */
        readonly freeGameOfferId?: string;

        /**
         * The jackpot's award ID. This changes every time the jackpot is awarded.
         */
        readonly jackpotNumber: string;

        /**
         * The amount won
         */
        readonly winAmount: number;

        /**
         * Not entirely sure what this means... yet...
         */
        readonly isCurrent?: boolean;
    }
}