module Zen.Slots {

    /**
     * Data keys used to retrieve data from the Free Games data container.
     */
    export enum FreeGamesDataKey {
      /** Gets a list of features allowed to perform the free games action. Read only. */
      FREEGAMES_ALLOWED_FEATURES = "FREEGAMES_ALLOWED_FEATURES",

      /** Indicates if free games is allowed based on the current feature. */
      FREEGAMES_CURRENT_FEATURE_ALLOWED = "FREEGAMES_CURRENT_FEATURE_ALLOWED",

      /** Gets the names of features in which the expiration/resume/accept new offer screens are allowed. Read only. */
      FREEGAMES_EXPIRATION_FEATURES = "FREEGAMES_EXPIRATION_FEATURES",

      /** Gets the names of features where the win amount is cleared upon activation. Read only. */
      FREEGAMES_CLEAR_WIN_ON_ACTIVATION_FEATURES = "FREEGAMES_CLEAR_WIN_ON_ACTIVATION_FEATURES",

      /** Gets the names of features where the rubbish bin should be shown. In most cases, this is just the base game. */
      FREEGAMES_RUBBISH_BIN_ALLOWED_FEATURES = "FREEGAMES_RUBBISH_BIN_ALLOWED_FEATURES",

      /** Indicates if the rubbish bin is allowed. Based on current feature name and whether autoplay is currently active. */
      FREEGAMES_IS_RUBBISH_BIN_ALLOWED = "FREEGAMES_IS_RUBBISH_BIN_ALLOWED",

      /** Indicates if the rubbish bin is allowed. Based on current feature name and whether autoplay is currently active. */
      FREEGAMES_IS_PLAY_LATER_BUTTON_ALLOWED = "FREEGAMES_IS_PLAY_LATER_BUTTON_ALLOWED",

      /** Gets the names of features where free games console updates are allowed. */
      FREEGAMES_CONSOLE_UPDATE_ALLOWED_FEATURES = "FREEGAMES_CONSOLE_UPDATE_ALLOWED_FEATURES",

      /** Indicates if the free games console updates are allowed. Based on current feature name. */
      FREEGAMES_IS_CONSOLE_UPDATE_ALLOWED = "FREEGAMES_IS_CONSOLE_UPDATE_ALLOWED",

      /** Gets a value indicating if "play later" has been chosen at any point. Read only. */
      FREEGAMES_PLAY_LATER_SELECTED = "FREEGAMES_PLAY_LATER_SELECTED",

      /** Gets a value indicating if any free games dialogue is displayed. Read only. */
      FREEGAMES_IS_DIALOGUE_DISPLAYED = "FREEGAMES_IS_DIALOGUE_DISPLAYED",

      /**
       * Gets or sets a value indicating if free games is currently in a refresh scenario. Defaults to true.
       * Upon the first post-refresh packet response, this should be set to false.
       */
      FREEGAMES_IS_REFRESH = "FREEGAMES_IS_REFRESH",

      /**
       * Indicates if the current offer is on the last game. Will also return true if no offer is active.
       */
      FREEGAMES_IS_LAST_FREE_GAME = "FREEGAMES_IS_LAST_FREE_GAME",
    }
}