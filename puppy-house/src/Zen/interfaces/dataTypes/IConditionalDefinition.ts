module Zen {

    /**
     * Represents the data structure of a conditional that can be evaluated.
     */
    export interface IConditionalDefinition {

        /**
         * Whether or not all of the main conditional sections need to return true to pass the overall conditional.
         * If this value is false, the conditional should act as an "or" (e.g. these dataKeys must match these conditions
         * OR these context values must match).
         */
        requireAllMatches?: boolean;

        /**
         * The keys to check in the DataManager when evaluated.
         */
        dataKeys?: Dictionary<any>[];

        /**
         * The fields to check in the triggering context.
         */
        context?: Dictionary<any>[];

        /**
         * The fields to check in the core game configuration.
         */
        gameConfig?: Dictionary<any>[];

        /**
         * The asset sets which must be loaded for the condition to pass.
         */
        assetSets?: string[];

        /**
         * Indicates that complex parsing should be performed on the conditional config before it is parsed into a conditional, allowing
         * for its contained strings to be replaced with values from the data manager, game config, etc.
         * See {@link Zen.ObjectUtilities#replaceComplexStrings} for more info.
         */
        doComplexParsing?: boolean;

        /**
         * If provided, will use this property key from the data manager as the default context for "context" conditionals
         */
        dataManagerContext?: string;
    }
}