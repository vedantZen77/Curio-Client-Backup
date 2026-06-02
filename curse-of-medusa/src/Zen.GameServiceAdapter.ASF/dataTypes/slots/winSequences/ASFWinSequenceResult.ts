/// <reference path="ASFBaseWinSequenceCollection.ts" />
/// <reference path="ASFStandardWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for win sequence types. Parent of ASFSpinResult and ASFCascadeResult
     */
    export abstract class ASFWinSequenceResult {

        /**
         * The amount won in CREDITS
         */
        public winAmount: number = 0;

        /**
         * The total win amount in CREDITS. Used by a feature (free spins)
         */
        public totalWinAmount: number = 0;

        /**
         * (Optional) Collection of all the different types of win sequences
         */
        public sequences?: Dictionary<ASFStandardWinSequenceCollection>;

        /**
         * TRUE if these wins resulted in a feature trigger
         */
        public isFeatureTrigger: boolean;

        /**
         * Number of free spins awarded in these win sequences
         */
        public freeSpinsAwarded?: number;

        /**
         * Adds a win sequence to the collection, creating the collection as needed.
         * @param group The win sequence type group
         * @param sequence The win sequence
         */
        public addSequence( sequence: ASFWinSequence ): void {
            if ( ( sequence.sequenceType === undefined ) || ( sequence.sequenceType === ASFWinSequenceType.UNKNOWN ) ) {
                sequence.sequenceType = ASFWinSequenceType.STANDARD;
            }

            if ( this.sequences === undefined ) {
                this.sequences = {};
            }

            let collection = ( this.sequences[sequence.sequenceType] as ASFStandardWinSequenceCollection );
            if ( collection === undefined ) {
                collection = new ASFStandardWinSequenceCollection();
                this.sequences[sequence.sequenceType] = collection;
            }

            collection.addSequence( sequence );

            if ( sequence.sequenceType !== ASFWinSequenceType.IGNORE ) {
                this.winAmount += sequence.winAmount;
                this.totalWinAmount += sequence.winAmount;
                if ( sequence.isFeatureTrigger ) {
                    this.isFeatureTrigger = true;
                }
                if ( sequence.freeSpinsAwarded !== undefined ) {
                    if ( this.freeSpinsAwarded === undefined ) {
                        this.freeSpinsAwarded = 0;
                    }
                    this.freeSpinsAwarded += sequence.freeSpinsAwarded;
                }
            }
        }

        /**
         * Gets a collection of win sequences by type
         * @param type The win sequence type
         */
        public getSequences( type: ASFWinSequenceType ): ASFStandardWinSequenceCollection {
            if ( this.sequences !== undefined ) {
                return ( this.sequences[type] as ASFStandardWinSequenceCollection );
            }
            return undefined;
        }

        /**
         * Collection of win sequences
         * 
         * NOTE: In a cascading reel game, this is not used.
         */
        public get winSequences(): Zen.Slots.IWinSequenceCollection {
            return this.getSequences( ASFWinSequenceType.STANDARD );
        }

        /**
         * Collection of win sequences that triggered a feature
         * 
         * NOTE: In a cascading reel game, this is not used.
         */
        public get triggerSequences(): Zen.Slots.IWinSequenceCollection {
            return this.getSequences( ASFWinSequenceType.FEATURE_TRIGGER );
        }

        /**
         * Collection of win sequences that triggered a feature
         * 
         * NOTE: In a cascading reel game, this is not used.
         */
        public get specialSequences(): Zen.Slots.IWinSequenceCollection {
            return this.getSequences( ASFWinSequenceType.SPECIAL );
        }
    }
}
