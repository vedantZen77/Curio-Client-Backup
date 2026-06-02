module Zen.GameServiceAdapter {

    /**
     * Contains data for a single win result
     */
    export class ASFWinSequence implements Zen.Slots.IWinSequence {

        /**
         * The number of the payline, or -1 for a scatter
         */
        public payline: number;

        /**
         * The unique ID of the win result
         */
        public id: string;

        /**
         * For "condensed" wins, this is the number of times this
         * win sequence has been applied.
         */
        public numberOfWins: number;

        /**
         * The amount won in CREDITS
         */
        public winAmount: number;

        /**
         * (Optional) the multipliers associated with this win sequence. Could be more than one, so treat as an array.
         */
        public multipliers: number[];

        /**
         * The array of positions in the vis area that form the win
         */
        public positions: number[];

        /**
         * The array of symbol IDs in the vis area that form the win
         */
        public symbols: string[];

        /**
         * Number of free spins awarded in this sequence
         */
        public freeSpinsAwarded?: number;

        /**
         * The win sequence type
         */
        public sequenceType: ASFWinSequenceType = ASFWinSequenceType.UNKNOWN;

        /**
         * (Optional) Additional meta data for the win sequence; game specific.
         * Initially, as provided by the service config, this is a dictionary keyed to the game state, but once
         * it's parsed into a ISpinResult/ASFWinSequence it will be the final meta data collection for the current game state
         */
        public metaData?: any;

        /**
         * (Optional) Array of game states where this sequence is relevant. If not provided, sequence is not returned
         * to game client
         */
        public gameStates?: string[];

        /**
         * Whether the sequence triggers a new feature
         */
        public get isFeatureTrigger(): boolean {
            return ( this.sequenceType === ASFWinSequenceType.FEATURE_TRIGGER );
        }
    }
}