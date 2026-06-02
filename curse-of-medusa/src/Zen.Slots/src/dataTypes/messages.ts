module Zen.Slots {

    /**
     * Various message codes used in most slot games.
     */
    export enum Messages {

        /**
         * Starts a game round request.
         * This must occur AFTER "GameMessages.SEND_GAMEPLAY_STOP"
         */
        START_ROUND_REQUEST = "Zen.Slots.Messages.START_ROUND_REQUEST",

        /**
         * Starts a game round. This is sent as soon as the spin button is clicked.
         * It is the game's responsibility to listen to this message and handle ending of
         * win presentation before sending "START_ROUND_REQUEST".
         */
        GAME_START_ROUND = "GAME_START_ROUND",

        /**
         * Finishes a game round.
         */
        GAME_FINISH_ROUND = "GAME_FINISH_ROUND",

        /**
         * Used to send a spin packet request.
         */
        REQUEST_SPIN = "Spin",

        /**
         * Used to send a packet request where a purchase option has been selected.
         * Should be used in place of REQUEST_SPIN, and should only be used in new wager situations.
         */
        REQUEST_PURCHASE = "Purchase",

        /**
         * Used to send a free spin packet request.
         */
        REQUEST_FREE_SPIN = "FreeSpin",

        /**
         * Used to send a refresh packet request.
         */
        REQUEST_REFRESH = "Refresh",

        /**
         * Used to send a respin packet request.
         */
        REQUEST_RESPIN = "Respin",

        /**
         * Used to send a bonus pick packet request.
         */
        REQUEST_BONUS_PICK = "BonusPick",

        /**
         * Used to send a progressive info update request.
         */
        REQUEST_PROGRESSIVE_INFO = "GetProgInfo",

        /**
         * Used to relay autoplay spin information.
         */
        AUTOPLAY_SPIN_INFO = "AUTOPLAY_SPIN_INFO",
    }
}