/// <reference path="../dataTypes/slots/ASFWinSequenceResult.ts>

module Zen.GameServiceAdapter {

    /**
     * Result container for a single symbol cascade
     */
    export class ASFCascadeResult extends ASFWinSequenceResult implements Zen.Slots.ICascadeResult {

        /**
         * ID of the cascade result
         */
        public id: string;

        /**
         * Array of symbols that have "exploded" (are part of a win sequence)
         */
        public explodePositions: number[];

        /**
         * Collection of symbols already within the visible area that are moving.
         * Key is the originating visible position, value is the target visible position
         */
        public cascadePositions: NumericDictionary<number>;

        /**
         * Collection of new symbols that are entering the visible area.
         * Key is the target visible position, value is the symbol ID
         */
        public addedSymbols: NumericDictionary<string>;

        /**
         * Array of symbols that represent the starting visible state (before cascade)
         */
        public startState: string[];

        /**
         * Array of symbols that represent the resulting visible state
         */
        public endState: string[];

        /**
         * The active multiplier for this cascade
         */
        public activeMultiplier?: number;
    }
}