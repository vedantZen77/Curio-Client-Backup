module Zen.Slots {

    /**
     * Result container for a single symbol cascade
     */
    export interface ICascadeResult {

        /**
         * ID of the cascade result
         */
        readonly id: string;

        /**
         * Array of symbols that have "exploded" (are part of a win sequence)
         */
        readonly explodePositions: number[];

        /**
         * Collection of symbols already within the visible area that are moving.
         * Key is the originating visible position, value is the target visible position
         */
        readonly cascadePositions: NumericDictionary<number>;

        /**
         * Collection of new symbols that are entering the visible area.
         * Key is the target visible position, value is the symbol ID
         */
        readonly addedSymbols: NumericDictionary<string>;

        /**
         * Array of symbols that represent the starting visible state (before cascade)
         */
        readonly startState: string[];

        /**
         * Array of symbols that represent the resulting visible state
         */
        readonly endState: string[];

        /**
         * Collection of win sequences relating to this cascade
         */
        readonly winSequences?: IWinSequenceCollection;

        /**
         * Collection of win sequences relating to this cascade that triggered a feature
         */
        readonly triggerSequences?: IWinSequenceCollection;

        /**
         * TRUE if this cascade resulted in a feature trigger
         */
        readonly isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in this cascade
         */
        readonly freeSpinsAwarded?: number;

        /**
         * The active multiplier for this cascade
         */
        readonly activeMultiplier?: number;

        /**
         * The amount won in CREDITS for this cascade.
         */
        readonly winAmount?: number;

        /**
         * The total win amount in CREDITS. Used by a feature (free spins)
         */
        readonly totalWinAmount?: number;
    }
}