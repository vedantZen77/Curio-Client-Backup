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
     * TRUE if game permits "MaxWays" branding. This has been moved to a data manager key to allow
     * for better control over it, since in future it might not always be dependent on Publisher ID.
     * @type {boolean}
     * @deprecated No longer to be used; it's always assumed to be TRUE
     */
    ALLOW_MAXWAYS_BRANDING = "Game.General.Data.ALLOW_MAXWAYS_BRANDING",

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
     * Returns type of progressive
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

    /**
     * TRUE if the feature buy option is allowed in this regulatory market
     */
    IS_FEATURE_BUY_ALLOWED = "Game.General.Data.IS_FEATURE_BUY_ALLOWED",

    /**
     * TRUE if the feature buy menu can be opened (checks Free Games state)
     * This is separate from IS_FEATURE_BUY_ALLOWED to keep the button visible
     */
    IS_FEATURE_BUY_MENU_OPENABLE = "Game.General.Data.IS_FEATURE_BUY_MENU_OPENABLE",

    /**
     * The currently selected feature buy option index. If no option is selected, the default is -1. 
     */
    FEATURE_BUY_MULTIPLIER = "Game.General.Data.FEATURE_BUY_MULTIPLIER",

    /**
     * TRUE if the retrigger animation is currently playing
     */
    IS_RETRIGGER_PLAYING = "Game.General.Data.IS_RETRIGGER_PLAYING",

    /**
     * TRUE if a big win sequence is currently active (counting up or showing)
     */
    IS_BIG_WIN_ACTIVE = "Game.General.Data.IS_BIG_WIN_ACTIVE",

    FEATURE0_BUY_MULTIPLIER = "Game.General.Data.FEATURE0_BUY_MULTIPLIER",
    FEATURE1_BUY_MULTIPLIER = "Game.General.Data.FEATURE1_BUY_MULTIPLIER",
    FEATURE2_BUY_MULTIPLIER = "Game.General.Data.FEATURE2_BUY_MULTIPLIER",

    /**
     * Feature buy selection availability
     */
    IS_FEATURE_BUY_SELECTION0_AVAILABLE = "Game.General.Data.IS_FEATURE_BUY_SELECTION0_AVAILABLE",
    IS_FEATURE_BUY_SELECTION1_AVAILABLE = "Game.General.Data.IS_FEATURE_BUY_SELECTION1_AVAILABLE",
    IS_FEATURE_BUY_SELECTION2_AVAILABLE = "Game.General.Data.IS_FEATURE_BUY_SELECTION2_AVAILABLE",

    /**
     * Selected feature buy option
     */
    SELECTED_FEATURE_BUY_OPTION = "Game.General.Data.SELECTED_FEATURE_BUY_OPTION",

    /**
     * Tracks whether the feature buy menu is currently active (open) for UI helpers such as keyboard navigation.
     */
    FEATURE_BUY_MENU_ACTIVE = "Game.General.Data.FEATURE_BUY_MENU_ACTIVE",

    /**
     * Tracks whether the feature buy confirmation menu is currently active (open).
     */
    FEATURE_BUY_CONFIRMATION_ACTIVE = "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE",

    /**
     * Tracks whether the intro screen is currently active (visible).
     */
    INTRO_SCREEN_ACTIVE = "Game.General.Data.INTRO_SCREEN_ACTIVE",

    /**
     * Tracks whether an error dialog is currently visible.
     */
    ERROR_ACTIVE = "Game.General.Data.ERROR_ACTIVE",

    /**
     * Tracks the AntiBet toggle state (1 = on, 0 = off).
     */
    ANTIBET_MODE = "Game.General.Data.ANTIBET_MODE",

    /**
     * Feature buy allowed anticipation groups
     */
    FEATURE_BUY_ALLOWED_ANTICIPATION_GROUPS = "Game.General.Data.FEATURE_BUY_ALLOWED_ANTICIPATION_GROUPS",

    /**
     * Collection of active wild multipliers provided by the service while in free spins.
     */
    FREESPIN_ACTIVE_MULTIPLIERS = "Game.General.Data.FREESPIN_ACTIVE_MULTIPLIERS",

    /**
     * Persisted level meter messages from SelectedFreeSpinMultiplierFamily token.
     * Used as fallback when token is not available (e.g., on refresh).
     * @type {string[]}
     */
    LEVEL_METER_MESSAGES = "Game.General.Data.LEVEL_METER_MESSAGES",

    /**
     * Persisted level meter level value from LevelUpCoinLevel token.
     * Used as fallback when token is not available (e.g., on refresh).
     * @type {number}
     */
    LEVEL_METER_LEVEL = "Game.General.Data.LEVEL_METER_LEVEL",

    /**
     * TRUE if forced turbo mode is currently active (spacebar held for turbo spin).
     * @type {boolean}
     */
    FORCED_TURBO_ACTIVE = "Game.General.Data.FORCED_TURBO_ACTIVE",
  }
}
