module Zen.GameServiceAdapter {

    /**
     * Enumeration of different types of win sequences. Used to categorize results in the 
     * ISpinResult container,
     */
    export enum ASFWinSequenceType {

        /**
         * Sequence type is not defined in configuration. Parser needs to determine the type at runtime.
         */
        UNKNOWN = "unknown",

        /**
         * Sequence is a standard win sequence
         */
        STANDARD = "standard",

        /**
         * Sequence is a feature trigger, which explicitly switches the game state to another feature
         */
        FEATURE_TRIGGER = "featureTrigger",

        /**
         * Sequence is a scatter
         */
        SPECIAL = "special",

        /**
         * Sequence is irrelevant and need not be parsed or provided to client
         */
        IGNORE = "ignore",
    }
}