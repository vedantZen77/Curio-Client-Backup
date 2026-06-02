module Zen {

    /**
     * Enumeration of "core" asset filenames to keep it consistent across classes
     */
    export enum CoreAsset {

        /**
         * The root game configuration
         */
        GAME_CONFIG = "gameConfig.json",

        /**
         * The asset set configuration.
         */
        ASSET_SET_CONFIG = "assetSetConfig.json",

        /**
         * The level configuration
         */
        LEVEL_CONFIG = "levels.json",

        /**
         * The client service configuration
         */
        SERVICE_CONFIG = "serviceConfig.json",

        /**
         * The "rule set" file
         */
        RULE_SET = "RuleSet.json",

        /**
         * The localized, global, string file
         */
        GLOBAL_STRINGS = "Strings.json",

        /**
         * The localized, game-specific, string file
         */
        GAME_STRINGS = "GameStrings.json",
    }
}