module Zen.Slots {

    /**
     * Contains data for a single win sequence
     */
    export interface IWinSequence {

        /**
         * The number of the payline, or -1 for a scatter
         */
        readonly payline: number;

        /**
         * The name attribute of the line set that contains this win sequence
         */
        readonly lineSetName?: string;

        /**
         * The unique ID of the win result
         */
        readonly id: string;

        /**
         * For "condensed" wins, this is the number of times this
         * win sequence has been applied.
         */
        readonly numberOfWins: number;

        /**
         * The amount won in CREDITS
         */
        readonly winAmount: number;

        /**
         * (Optional) The multipliers associated with this win sequence. Could be more than one, so treat as an array.
         */
        readonly multipliers?: number[];

        /**
         * (Optional) All awards associated with this win sequence, keyed by award type.
         */
        readonly awards?: Dictionary<number[]>;

        /**
         * The array of positions in the vis area that form the win
         */
        readonly positions: number[];

        /**
         * The array of symbol IDs in the vis area that form the win
         */
        readonly symbols: string[];

        /**
         * Whether the sequence triggers a new feature
         */
        readonly isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in this sequence
         */
        readonly freeSpinsAwarded?: number;
    }
}