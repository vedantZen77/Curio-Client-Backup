/// <reference path="../ASFVisibleArea.ts" />
/// <reference path="ASFWinSequence.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of win results
     */
    export abstract class ASFBaseWinSequenceCollection implements Zen.Slots.IWinSequenceCollection {

        /**
         * The amount won in CREDITS
         */
        public winAmount: number = 0;

        /**
         * Array of win sequences
         */
        public sequences: ASFWinSequence[];

        /**
         * Whether the sequence triggers a new feature
         */
        public isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in this sequence collection
         */
        public freeSpinsAwarded?: number;

        /**
         * Parse the win results from the packet data
         * @param config The ASF configuration
         * @param visArea The current vis area
         * @param bet The current bet
         * @param inFreeSpins whether currently in free spins or not
         * @param packetData The packet data
         */
        public abstract parse( config: ASFConfiguration, visArea: ASFVisibleArea, bet: ASFBet, inFreeSpins: boolean, packetData: any ): void;

        /**
         * Get a sequence from the collection by ID
         * @param id The sequence ID
         */
        public getSequenceById( id: string ): ASFWinSequence {
            if ( ( this.sequences !== undefined ) && ( this.sequences.length > 0 ) ) {
                for ( let sequence of this.sequences ) {
                    if ( sequence.id === id ) {
                        return sequence;
                    }
                }
            }
            return undefined;
        }

        /**
         * Add a win sequence to the collection
         * @param sequence The sequence to add
         */
        public addSequence( sequence: ASFWinSequence ): void {
            if ( this.sequences === undefined ) {
                this.sequences = [];
            }
            this.sequences.push( sequence );

            if ( sequence.isFeatureTrigger ) {
                this.isFeatureTrigger = true;
            }

            if ( sequence.freeSpinsAwarded !== undefined ) {
                if ( this.freeSpinsAwarded === undefined ) {
                    this.freeSpinsAwarded = 0;
                }
                this.freeSpinsAwarded += sequence.freeSpinsAwarded;
            }

            if ( sequence.winAmount !== undefined ) {
                if ( this.winAmount === undefined ) {
                    this.winAmount = 0;
                }
                this.winAmount += sequence.winAmount;
            }

            this.sortSequences();
        }

        /**
         * Sort the win sequences. Systems like Recode do not give them in the expected order.
         */
        protected sortSequences(): void {
            if ( ( this.sequences !== undefined ) && ( this.sequences.length > 1 ) ) {
                this.sequences.sort( this.sortSequencesComparer.bind( this ) );
            }
        }

        /**
         * Comparer for sorting win sequences
         * @param seq1 The first win sequence
         * @param seq2 The second win sequence
         */
        protected sortSequencesComparer( seq1: Zen.Slots.IWinSequence, seq2: Zen.Slots.IWinSequence ): number {
            // Feature triggers go last
            if ( seq1.isFeatureTrigger !== seq2.isFeatureTrigger ) {
                return ( seq1.isFeatureTrigger ? 1 : -1 );
            }

            // Descending win amount
            if ( seq1.winAmount !== seq2.winAmount ) {
                return ( seq2.winAmount - seq1.winAmount );
            }

            // Descending win sequence length
            if ( seq1.positions.length !== seq2.positions.length ) {
                return ( seq2.positions.length - seq1.positions.length );
            }

            // Paylines given priority in order they come, ascending
            return ( seq1.payline - seq2.payline );
        }
    }
}