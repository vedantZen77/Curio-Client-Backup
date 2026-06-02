module Zen.Slots {

    /**
     * Contains data for a single purchase option, held in the @type {IPurchaseOptionCollection}
     */
    export interface IPurchaseOption {

        /**
         * The unique identifier for the option
         */
        readonly id: number;

        /**
         * The unique name of the option
         */
        readonly name: string;

        /**
         * The multiplier to be applied for this option
         */
        readonly multiplier: number;

        /**
         * Flag to ignore the maxCost that was passed in with the overall collection
         */
        readonly ignoreMaxCost: number;

        /**
         * The outcome state for this purchase option (e.g., "FreeSpins", "Bonus")
         */
        readonly outcomeState: string;
    }
}