module Zen.Slots {

    /**
     * Data describing information about a coin size.
     */
    export interface ICoinSizeData {

        /**
         * The actual coin size.
         */
        coinSize: number;

        /**
         * The index of the current coin size.
         */
        coinSizeIndex: number;

        /**
         * An array of valid coin sizes.
         */
        validCoinSizes: number[];
    }
}