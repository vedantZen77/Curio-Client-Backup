module Zen.Slots {

    /**
     * Messages specific to game settings
     */
    export enum SettingsMessage {

        /**
         * Message sent when quick spin is enabled
         */
        QUICK_SPIN_ENABLED = "QUICK_SPIN_ENABLED",

        /**
         * Message sent when quick spin is disabled
         */
        QUICK_SPIN_DISABLED = "QUICK_SPIN_DISABLED",

        /**
         * Message sent when turbo spin is enabled
         */
        TURBO_SPIN_ENABLED = "TURBO_SPIN_ENABLED",

        /**
         * Message sent when turbo spin is disabled
         */
        TURBO_SPIN_DISABLED = "TURBO_SPIN_DISABLED",

        /**
         * Message sent when space to spin is enabled
         */
        SPACE_TO_SPIN_ENABLED = "SPACE_TO_SPIN_ENABLED",

        /**
         * Message sent when space to spin is disabled
         */
        SPACE_TO_SPIN_DISABLED = "SPACE_TO_SPIN_DISABLED",

        /**
         * Message sent when enter to spin is enabled
         */
        ENTER_TO_SPIN_ENABLED = "ENTER_TO_SPIN_ENABLED",

        /**
         * Message sent when enter to spin is disabled
         */
        ENTER_TO_SPIN_DISABLED = "ENTER_TO_SPIN_DISABLED",

        /**
         * Message sent when all sounds are enabled
         */
        ALL_SOUNDS_ENABLED = "ALL_SOUNDS_ENABLED",

        /**
         * Message sent when all sounds are disabled
         */
        ALL_SOUNDS_DISABLED = "ALL_SOUNDS_DISABLED",

        /**
         * Message sent when game sounds are enabled
         */
        GAME_SOUNDS_ENABLED = "GAME_SOUNDS_ENABLED",

        /**
         * Message sent when game sounds are disabled
         */
        GAME_SOUNDS_DISABLED = "GAME_SOUNDS_DISABLED",

        /**
         * Message sent when background sounds are enabled
         */
        BACKGROUND_SOUNDS_ENABLED = "BACKGROUND_SOUNDS_ENABLED",

        /**
         * Message sent when background sounds are disabled
         */
        BACKGROUND_SOUNDS_DISABLED = "BACKGROUND_SOUNDS_DISABLED",

        /**
         * Message sent when the tutorial is enabled
         */
        SHOW_TUTORIAL_ENABLED = "SHOW_TUTORIAL_ENABLED",

        /**
         * Message sent when the tutorial is disabled
         */
        SHOW_TUTORIAL_DISABLED = "SHOW_TUTORIAL_DISABLED",
    }
}