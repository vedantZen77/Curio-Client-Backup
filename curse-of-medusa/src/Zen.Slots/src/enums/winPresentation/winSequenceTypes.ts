module Zen.Slots {

    /**
     * Enumeration of different types of win sequences. Used to categorize results in the ISpinResult container.
     */
    export enum WinSequenceType {

        /**
         * Sequence type is not defined in configuration. Parser needs to determine the type at runtime.
         */
        UNKNOWN = "unknown",

        /**
         * Sequence is a standard win sequence
         */
        STANDARD = "standard",

        /**
         * Sequence is a feature trigger which explicitly switches the game state to another feature
         */
        FEATURE_TRIGGER = "featureTrigger",

        /**
         * Sequence is special in that it's not relevant to win presentation, but the game still has to know about it
         */
        SPECIAL = "special",

        /**
         * Sequence is irrelevant and need not be parsed or provided to client. It's never added to the spin result.
         */
        IGNORE = "ignore",

        /**
         * Sequence is a potential win that *may* occur if a specific reel lands in a certain way.  Typically used for
         * service-determined anticipation.
         */
        POTENTIAL = "potential",
    }
}