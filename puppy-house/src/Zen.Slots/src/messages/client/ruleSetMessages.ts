module Zen.Slots {

    /**
     * Messages to indicate that certain features have been disabled or forced due to ruleset settings.
     */
    export enum RuleSetMessages {

        /**
         * Sent if autoplay is enabled due to the ruleset.
         */
        AUTOPLAY_AVAILABLE = "AUTOPLAY_AVAILABLE",

        /**
         * Sent if autoplay is disabled via the ruleset.
         */
        AUTOPLAY_NOT_AVAILABLE = "AUTOPLAY_NOT_AVAILABLE",

        /**
         * Sent if the ruleset is configured to only allow enabling autoplay via the custom autoplay menu.
         */
        AUTOPLAY_CUSTOM_ALWAYS = "AUTOPLAY_CUSTOM_ALWAYS",

        /**
         * Sent if customizable autoplay is enabled via the ruleset.
         */
        AUTOPLAY_CUSTOM_AVAILABLE = "AUTOPLAY_CUSTOM_AVAILABLE",

        /**
         * Sent if customizable autoplay is disabled via the ruleset.
         */
        AUTOPLAY_CUSTOM_NOT_AVAILABLE = "AUTOPLAY_CUSTOM_NOT_AVAILABLE",

        /**
         * Sent if autoplay until stop is available via the ruleset.
         */
        AUTOPLAY_HAS_STOP_AVAILABLE = "AUTOPLAY_HAS_STOP_AVAILABLE",

        /**
         * Sent if autoplay until stop is disabled via the ruleset.
         */
        AUTOPLAY_HAS_STOP_NOT_AVAILABLE = "AUTOPLAY_HAS_STOP_NOT_AVAILABLE",

        /**
         * Sent if quick spin is enabled via the ruleset.
         */
        QUICK_SPIN_AVAILABLE = "QUICK_SPIN_AVAILABLE",

        /**
         * Sent if quick spin is disabled via the ruleset.
         */
        QUICK_SPIN_NOT_AVAILABLE = "QUICK_SPIN_NOT_AVAILABLE",

        /**
         * Sent if quick stop is enabled via the ruleset.
         */
        QUICK_STOP_AVAILABLE = "QUICK_STOP_AVAILABLE",

        /**
         * Sent if quick stop is disabled via the ruleset.
         */
        QUICK_STOP_NOT_AVAILABLE = "QUICK_STOP_NOT_AVAILABLE",

        /**
         * Sent if sound controls are enabled via the ruleset.
         */
        SOUND_CONTROLS_AVAILABLE = "SOUND_CONTROLS_AVAILABLE",

        /**
         * Sent if sound controls are disabled via the ruleset.
         */
        SOUND_CONTROLS_NOT_AVAILABLE = "SOUND_CONTROLS_NOT_AVAILABLE",

        /**
         * Sent if spacebar to spin is enabled via the ruleset.
         */
        SPACEBAR_TO_SPIN_AVAILABLE = "SPACEBAR_TO_SPIN_AVAILABLE",

        /**
         * Sent if spacebar to spin is disabled via the ruleset.
         */
        SPACEBAR_TO_SPIN_NOT_AVAILABLE = "SPACEBAR_TO_SPIN_NOT_AVAILABLE",

        /**
         * Sent out if the "powered by" display is enabled via the ruleset.
         */
        POWERED_BY_AVAILABLE = "POWERED_BY_AVAILABLE",

        /**
         * Sent out if the "powered by" display is disabled via the ruleset.
         */
        POWERED_BY_NOT_AVAILABLE = "POWERED_BY_NOT_AVAILABLE",

        /**
         * Sent out if "reelbet" settings are globally disabled via the ruleset.
         */
        REELBET_NOT_AVAILABLE = "REELBET_NOT_AVAILABLE",

        /**
         * Sent out if the tutorial is disabled via the ruleset.
         */
        DISABLE_TUTORIAL = "DISABLE_TUTORIAL",
    }
}