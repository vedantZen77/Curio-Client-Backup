module Zen {
    /**
     * Comprises a collection of ISpineSequenceEntryConfig. Used by the SpineAnimationComponent method
     * playAnimationSequence( name ) method.
     */
    export interface ISpineAnimationSequence {
        /**
         * The name of this sequence
         */
        name: string;

        /**
         * The skin to apply when this sequence is played
         */
        skin: string;

        /**
         * Whether this entire sequence loops
         */
        loop: boolean;

        /**
         * Messages that trigger this sequence to play
         */
        playMessages: string[];

        /**
         * The conditions that must pass for the sequence to play.
         */
        playConditions: IConditional;

        /**
         * Messages that trigger this sequence to skip
         */
        skipMessages: string[];

        /**
         * Messages that trigger a looping sequence to complete without looping again
         */
        loopBreakMessages: string[];

        /**
         * The configurations for the animations within this sequence
         */
        sequenceEntries: ISpineSequenceEntryConfig[];

        /**
         * Whether or not complex parsing should be run against this spine sequence before it runs.
         * 
         * The context of the token replacement will be the parcel of the last play message which the spine animation component received.
         * In most cases, that will be the parcel of the message which triggered the animation sequence to play.
         */
        doComplexParsing?: boolean;
    }
}