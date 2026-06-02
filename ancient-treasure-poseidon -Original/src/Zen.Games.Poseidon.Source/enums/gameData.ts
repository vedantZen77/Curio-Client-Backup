module Game.General {

    /**
     * General purpose game-specific data properties.
     */
    export enum Data {
        /**
         * Whether or not the win sequence includes High1 symbol.
         * @type {Boolean}
         */
        WINS_INCLUDES_HIGH1 = "Game.General.Data.WINS_INCLUDES_HIGH1",
        /**
         * The current game feature.
         * @type {GameFeature}
         */
        CURRENT_FEATURE = "Game.General.Data.CURRENT_FEATURE",

        /**
         * The configured game data config.
         * @type {GameDataConfig}
         */
        DATA_CONFIG = "Game.General.Data.DATA_CONFIG",

        /**
         * TRUE if the bet was valid upon startup.
         * @type {boolean}
         */
        STARTUP_BET_VALID = "Game.General.Data.STARTUP_BET_VALID",

        /**
         * TRUE if there was an existing offer ID upon startup.
         * @type {boolean}
         */
        INITIAL_FREE_GAMES_OFFER = "Game.General.Data.INITIAL_FREE_GAMES_OFFER",

        /**
         * The game state as it was when the most recent round was started.  If this is queried before any
         * rounds are started, it will return the current game state (the one refreshed into).
         * @type {string}
         */
        GAME_STATE_AT_START_OF_ROUND = "Game.General.Data.GAME_STATE_AT_START_OF_ROUND",

        /**
         * The current active multiplier. Only relevant to free spins, during which this increments on each cascade.
         * 
         * This is appropriately updated throughout the cascade sequence, such that it always reflects the current
         * multiplier state as it should be presented to the player rather than the final multiplier after all cascades.
         * @type {number}
         */
        CURRENT_MULTIPLIER = "Game.General.Data.CURRENT_MULTIPLIER",

        /**
         * The multiple of {@link Zen.Slots.BetData.BET_SIZE} that was last won based on the query-time value of 
         * {@link Zen.Slots.WinPresentationData.RUNNING_WIN}. This can return a non-whole number as it solely
         * represents the result of that division.
         * @type {number}
         */
        WIN_MULTIPLE = "Game.General.Data.WIN_MULTIPLE",

        /**
         * The multiple of {@link Zen.Slots.BetData.BET_SIZE} that was last won based on the query-time value of 
         * {@link Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN}. This can return a non-whole number as it solely
         * represents the result of that division.
         * @type {number}
         */
        TOTAL_WIN_MULTIPLE = "Game.General.Data.TOTAL_WIN_MULTIPLE",

        /**
         * TRUE if game permits "MegaWays" branding. This has been moved to a data manager key to allow
         * for better control over it, since in future it might not always be dependent on Publisher ID.
         * @type {boolean}
         * @deprecated No longer to be used; it's always assumed to be TRUE
         */
        ALLOW_MEGAWAYS_BRANDING = "Game.General.Data.ALLOW_MEGAWAYS_BRANDING",

        /**
         * Is the game in a free spin state. Can override compared state as a parameter. Defaults to current game state.
         */
        IS_IN_FREESPINS = "Game.General.IS_IN_FREESPINS",

        /**
         * TRUE if game is running under a progressive Module ID
         * @type {boolean}
         */
        IS_PROGRESSIVE = "Game.General.IS_PROGRESSIVE",

        /**
         * Returns type of progressive, either "WoWPot" or "MapleMoolah"
         * @type {string}
         */
        PROGRESSIVE_TYPE = "Game.General.PROGRESSIVE_TYPE",

        /**
         * Returns language code
         * @type {string}
         */
        LANGUAGE_CODE = "Game.General.Data.LANGUAGE_CODE",

        /**
         * TRUE if voice overs are allowed in this regulatory market
         */
        VOICE_OVERS_ENABLED = "Game.General.Data.VOICE_OVERS_ENABLED",
    }
}