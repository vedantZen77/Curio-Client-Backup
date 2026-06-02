module Zen.Slots {

    /**
     * A collection of information relating to win sequences
     */
    export interface IWinSequenceCollection {

        /**
         * The amount won in CREDITS
         */
        readonly winAmount: number;

        /**
         * Array of win sequences
         */
        readonly sequences: IWinSequence[];

        /**
         * Whether the sequence triggers a new feature
         */
        readonly isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in this sequence collection
         */
        readonly freeSpinsAwarded?: number;
    }
}