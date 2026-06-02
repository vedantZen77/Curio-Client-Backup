module Zen.CasinoSystemAdapter {

    /**
     * Configuration options necessary to start autoplay
     */
    export class AutoPlayOptions implements IAutoplaySession {

        /**
         * String provided by V that states autoplay is "until stop"
         */
        public static readonly UNTIL_STOP = "untilstop";

        /**
         * String provided by V that states autoplay should open the "custom" window
         */
        public static readonly CUSTOM = "custom";

        /**
         * The number of spins. Can be a number, "untilstop" or "custom".
         */
        public spins: number;

        /**
         * The selected coin size
         */
        public selectedCoinSize: number;

        /**
         * The selected number of coins
         */
        public selectedCoinsBet: number;

        /**
         * Array of valid coin sizes. Linked to "selectedCoinSize".
         */
        public coinSizeOptions: number[];

        /**
         * Array of valid "number of coins" values. Linked to "selectedCoinsBet".
         */
        public betSizeOptions: number[];

        /**
         * The current bet
         */
        public betSize: number;

        /**
         * Number of paylines
         */
        public numPaylines: number;

        /**
         * TRUE if autoplay should stop on a jackpot win
         */
        public stopOnJackpotWin: boolean = false;

        /**
         * TRUE if a jackpot is available
         */
        public isJackpotAvailable: boolean;

        /**
         * TRUE if "until stop" was selected
         * 
         * This is necessary for cases where a maximum spin count is defined by V
         */
        public isUntilStop: boolean = false;

        /**
         * The current side bet
         */
        public sideBet: number = 0;

        /**
         * Don't know what this is; it isn't documented in the Titan API documentation
         */
        public spinLimitOffset?: number;

        /**
         * The index of the purchase option selected
         */
        public purchaseOptionIndex?: number;
    }
}