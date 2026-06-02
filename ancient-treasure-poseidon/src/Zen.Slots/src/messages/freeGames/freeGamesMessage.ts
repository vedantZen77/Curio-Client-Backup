module Zen.Slots {

    /**
     * Messages specific to free games
     */
    export enum FreeGamesMessage {
      /**
       * Message sent whenever the casino system adapter should acknowledge
       * a free games status change. This is meant to be sent when dialogs close, not when
       * the offer changes, because it impacts the presentation of UI elements by V or Titan.
       */
      UPDATE_GAME_STATUS = "Zen.Slots.FreeGamesMessage.UPDATE_GAME_STATUS",

      /**
       * Message sent to set or clear the current game.
       * Parcel is the Offer ID to set, or "undefined" (default) to clear
       * @param {string} Parcel: the Offer ID
       */
      SET_CURRENT_GAME = "FreeGames.SetCurrentGame",

      /**
       * Message sent to remove an offer from the free games offer list
       * @param {string} Parcel: the Offer ID
       */
      REMOVE_OFFER = "FreeGames.RemoveOffer",

      // The following are messages used primarily by the console implementation and the UI dialogs.

      /**
       * Sent when the discard confirm button is clicked.
       */
      FREE_GAMES_DISCARD_CLICKED = "FREE_GAMES_DISCARD_CLICKED",

      /**
       * Sent when the "keep" button is clicked.
       */
      FREE_GAMES_KEEP_CLICKED = "FREE_GAMES_KEEP_CLICKED",

      /**
       * Used for activation of free games offers.
       */
      FREE_GAMES_ACTIVATE_OFFER = "FREE_GAMES_ACTIVATE_OFFER",

      /**
       * Used to resume free games.
       */
      FREE_GAMES_RESUME_BUTTON_CLICKED = "FREE_GAMES_RESUME_BUTTON_CLICKED",

      /**
       * Used for the continue button in free games dialogs.
       */
      FREE_GAMES_CONTINUE = "FREE_GAMES_CONTINUE",

      /**
       * Used for the next button in free games dialogs.
       */
      FREE_GAMES_NEXT = "FREE_GAMES_NEXT",

      /**
       * Used for closing all free games dialogs.
       */
      CLOSE_ALL_DIALOGS = "CLOSE_ALL_DIALOGS",

      /**
       * Used when the "Play Later" button is clicked.
       */
      PLAY_FREE_GAMES_LATER = "PLAY_FREE_GAMES_LATER",

      /**
       * Used when the "Back to Game" button is clicked.
       */
      BACK_TO_GAME = "BACK_TO_GAME",

      /**
       * Shows the free games rubbish bin.
       */
      RUBBISH_SHOW = "FG_RUBBISH_SHOW",

      /**
       * Hides the free games rubbish bin.
       */
      RUBBISH_HIDE = "FG_RUBBISH_HIDE",

      /**
       * Shows the free games play later button.
       */
      PLAY_LATER_BUTTON_SHOW = "FG_PLAY_LATER_BUTTON_SHOW",

      /**
       * Hides the free games play later button.
       */
      PLAY_LATER_BUTTON_HIDE = "FG_PLAY_LATER_BUTTON_HIDE",

      /**
       * Calls for an update of the free games state.
       */
      UPDATE_STATE = "FREEGAMES_UPDATE_STATE",

      /**
       * Sent when an offer is explicitly activated for the purposes of being played.
       * FREE_GAMES_ACTIVATE_OFFER is not reliable for this as offers are also activated before being discarded.
       * This message is only sent when an offer is activated because the user will now be playing free games.
       */
      OFFER_ACTIVATED_FOR_PLAY = "Zen.Slots.FreeGamesMessage.OFFER_ACTIVATED_FOR_PLAY",

      /**
       * Sent when all discard options are to be removed
       */
      REMOVE_DISCARD = "Zen.Slots.FreeGamesMessage.REMOVE_DISCARD",

      /**
       * Sent when all expiration dates options are to be removed
       */
      REMOVE_EXPIRATION = "Zen.Slots.FreeGamesMessage.REMOVE_EXPIRATION",
      
      /**
       * Sent when it is the last spin in free game
       */
      LAST_SPIN_IN_FREEGAME = "Zen.Slots.FreeGamesMessage.LAST_SPIN_IN_FREEGAME",
    }
}