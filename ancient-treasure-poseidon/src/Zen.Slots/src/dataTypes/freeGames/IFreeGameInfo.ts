module Zen.Slots {

    /**
     * Container for a free games offer
     */
    export interface IFreeGameInfo {

        /**
         * The first "name" field
         */
        readonly name1: string;

        /**
         * The second "name" field
         */
        readonly name2: string;

        /**
         * The offer's end date, in server time
         */
        readonly endDate: string;

        /**
         * The total win amount (in cents) in this offer (excluding any progressive winnings)
         */
        readonly sumWinnings: number;

        /**
         * (Optional) The total direct-to-cash progressive winnings (in cents) in this offer
         */
        readonly progSumWinnings?: number;

        /**
         * The offer's credit type; whether it's applied to Bonus or Cash balance
         */
        readonly creditType: string;

        /**
         * The offer's max cost
         */
        readonly maxCost: number;

        /**
         * The number of free games remaining
         */
        readonly gamesRemaining: number;

        /**
         * The number of free games played so far
         */
        readonly gamesPlayed: number;

        /**
         * The number of free games awarded
         */
        readonly gamesAwarded: number;

        /**
         * Whether the offer has been explicitly discarded by the player
         */
        readonly isDiscarded: boolean;

        /**
         * Whether the offer has expired
         */
        readonly isExpired: boolean;

        /**
         * Whether the offer is completed
         */
        readonly isCompleted: boolean;

        /**
         * The complete id of the offer (offerId & instanceId)
         */
        readonly id: string;

        /**
         * The offer's current bet settings
         */
        readonly bet: IBetData;
    }
}