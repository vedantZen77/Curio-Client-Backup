module Zen.GameServiceAdapter {

    /**
     * Additional win information that's provided by the packet and isn't considered a win sequence
     */
    export class ASFExtraWin {

        /**
         * The unique ID of the win
         */
        public id: string;

        /**
         * The type of the win... "AwardedExtraWin", for example. This may change across game services.
         */
        public winType?: string;

        /**
         * The amount won in CREDITS
         */
        public winAmount: number;

        /**
         * Number of free spins awarded in this sequence
         */
        public freeSpinsAwarded?: number;
    }
}