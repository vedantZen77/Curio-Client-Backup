module Zen.CasinoSystemAdapter {

    /**
     * Collection of message codes sent and received by the casino adapter
     */
    export enum CasinoAdapterMessage {

        /***** SYSTEM MESSAGES - Send externally by the game engine, handled by the casino adapter *****/

        /**
         * Message sent by console UI for when sounds should be enabled
         */
        SOUNDS_ENABLED = "ALL_SOUNDS_ENABLED",

        /**
         * Message sent by console UI for when sounds should be disabled
         */
        SOUNDS_DISABLED = "ALL_SOUNDS_DISABLED",

        /**
         * Message sent by console UI for when bonus bubble should be shown
         */
        SHOW_BONUS_BUBBLE = "SHOW_BONUS_BUBBLE",

        /**
         * Message sent by console UI for when bonus bubble should be hidden
         */
        HIDE_BONUS_BUBBLE = "HIDE_BONUS_BUBBLE",

        /***** CASINO SYSTEM MESSAGES - Send by casino adapter, handled by game engine somewhere *****/

        /**
         * Message sent by casino adapter when the sound controls should not be available
         */
        SOUND_CONTROLS_NOT_AVAILABLE = "SOUND_CONTROLS_NOT_AVAILABLE",
    }
}