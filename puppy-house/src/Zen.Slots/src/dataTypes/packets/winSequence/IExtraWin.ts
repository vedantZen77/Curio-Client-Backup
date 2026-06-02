module Zen.Slots {

    /**
     * Additional win information that's provided by the packet and isn't considered a win sequence
     */
    export interface IExtraWin {

        /**
         * The unique ID of the win
         */
        readonly id?: string;

        /**
         * The type of the win... "AwardedExtraWin", for example. This may change across game services.
         */
        readonly winType?: string;

        /**
         * The amount won in CREDITS
         */
        readonly winAmount: number;
    }
}