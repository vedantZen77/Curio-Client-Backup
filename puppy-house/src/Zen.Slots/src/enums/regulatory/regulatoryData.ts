module Zen.Slots {

    /**
     * Data points for variables relatyed to regulatory compliance
     */
    export enum RegulatoryData {
        /**
         * TRUE if respins where the cost=bet are enabled
         * 
         * Currently not supported by any provider, eventual support planned for Quantum
         * @type {boolean}
         */
        BET_FIXED_RESPINS_ENABLED = "Zen.Slots.RegulatoryData.BET_FIXED_RESPINS_ENABLED",

        /**
         * TRUE if "hot mode" is enabled
         * @type {boolean}
         */
        HOT_MODE_ENABLED = "Zen.Slots.RegulatoryData.HOT_MODE_ENABLED",

        /**
         * True if Hyperspins suggestions are enabled, as provided in "Book of Oz: Lock 'n' Spin"
         * @type {boolean}
         */
        HYPERSPINS_SUGGESTIONS_ENABLED = "Zen.Slots.RegulatoryData.HYPERSPINS_SUGGESTIONS_ENABLED",

        /**
         * True if changing your bet does not disable Hyperspins
         * NOTE: This is currently not available in Titan 2.20.1
         * @type {boolean}
         */
        HYPERSPINS_BET_CHANGE_ENABLED = "Zen.Slots.RegulatoryData.HYPERSPINS_BET_CHANGE_ENABLED",

        /**
         * True if Hyperspins will remain enabled when coming back from a feature
         * NOTE: This is currently not available in Titan 2.20.1
         * @type {boolean}
         */
        HYPERSPINS_ENABLED_AFTER_FEATURE = "Zen.Slots.RegulatoryData.HYPERSPINS_ENABLED_AFTER_FEATURE",

        /**
         * TRUE if player protection dialogs are enabled
         * @type {boolean}
         */
        PLAYER_PROTECTION_ENABLED = "Zen.Slots.RegulatoryData.PLAYER_PROTECTION_ENABLED",

        /**
         * TRUE if "Don't Show Again" option is available in player protection dialog
         * @type {boolean}
         */
        PLAYER_PROTECTION_ALLOW_DONT_SHOW_AGAIN = "Zen.Slots.RegulatoryData.PLAYER_PROTECTION_ALLOW_DONT_SHOW_AGAIN",

        /**
         * Multiple of bet at which player protection dialog is shown
         * @type {number}
         */
        PLAYER_PROTECTION_BET_MULTIPLIER = "Zen.Slots.RegulatoryData.PLAYER_PROTECTION_BET_MULTIPLIER",

        /**
         * TRUE if clicking "Yes" in the player protection dialog counts as enabling "Don't Show Again"
         * @type {boolean}
         */
        PLAYER_PROTECTION_YES_ACTS_AS_DONT_SHOW_AGAIN = "Zen.Slots.RegulatoryData.PLAYER_PROTECTION_YES_ACTS_AS_DONT_SHOW_AGAIN",

        /**
         * Returns whether a given purchase option is allowed to be purchased in the current environment
         * This does NOT indicate if the purchase option has been actively enabled by the user
         * Valid purchase options are enumerated in @type {Zen.Slots.PurchaseOptions}
         * @type {boolean}
         */
        PURCHASE_OPTION = "Zen.Slots.RegulatoryData.PURCHASE_OPTION",

        /**
         * TRUE to allow the word "jackpot" in game; should be FALSE for Germany markets
         * Necessary for Germany regulatory compliance.
         * @type {boolean}
         */
        ALLOW_JACKPOT_REFERENCE = "Zen.Slots.RegulatoryData.ALLOW_JACKPOT_REFERENCE",

        /**
         * TRUE if transition requires a "Continue" button.
         * Necessary for UKGC regulatory compliance.
         * @type {boolean}
         */
        HAS_TRANSITION_CONTINUE = "Zen.Slots.RegulatoryData.HAS_TRANSITION_CONTINUE",

        /**
         * TRUE if wins <= bet are "restricted" (reduced effects).
         * Necessary for UKGC regulatory compliance.
         * @type {boolean}
         */
        ARE_WINS_RESTRICTED = "Zen.Slots.RegulatoryData.ARE_WINS_RESTRICTED",

        /**
         * TRUE if all user interaction elements must be clearly defined.
         * If TRUE, clicking on the reels should *NOT* initiate a spin.
         * @type {boolean}
         */
        INTERACTION_BOUNDARY_REQUIRED = "Zen.Slots.RegulatoryData.INTERACTION_BOUNDARY_REQUIRED",

        /**
         * Custom regulatory setting. Could differ on a per game basis.
         * For Titan, these are provided through a custom extension ("gameApi.extensions.teApi.settings").
         */
        CUSTOM_REGULATORY_SETTING = "Zen.Slots.RegulatoryData.CUSTOM_REGULATORY_SETTING",

        /**
         * Returns TRUE if paytable should show progressive seed values
         */
        SHOW_PROGRESSIVE_SEED_VALUES = "Zen.Slots.RegulatoryData.SHOW_PROGRESSIVE_SEED_VALUES",

        /**
         * Returns collection of progressive seed values
         */
        PROGRESSIVE_SEED_VALUES = "Zen.Slots.RegulatoryData.PROGRESSIVE_SEED_VALUES",

        /**
         * If TRUE, voice overs must be in the language of the region
         */
        REGIONAL_VOICE_OVER_REQUIRED = "Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_REQUIRED",

        /**
         * If REGIONAL_VOICE_OVER_REQUIRED is TRUE, this is the regional language that the voice overs
         * must be in
         */
        REGIONAL_VOICE_OVER_LANGUAGE = "Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_LANGUAGE",

        /**
         * TRUE if the ability to discard free games is to be removed
         * @type {boolean}
         */
        HIDE_FREE_GAMES_DISCARD_ICON = "Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_DISCARD_ICON",

        /**
         * TRUE if the expiration date of a free game offer is to be removed
         * @type {boolean}
         */
        HIDE_FREE_GAMES_EXPIRATION = "Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_EXPIRATION",

        /**
         * TRUE if the play later button of a free game offer is to be removed
         * @type {boolean}
         */
        HIDE_FREE_GAMES_PLAY_LATER_BUTTON = "Zen.Slots.RegulatoryData.HIDE_FREE_GAMES_PLAY_LATER_BUTTON",

        /**
         * TRUE if pot collect and aggregation mechanics are allowed. The pot coll
         */
        IS_COLLECTION_AGGREGATION_ALLOWED = "Zen.Slots.RegulatoryData.IS_COLLECTION_AGGREGATION_ALLOWED",
    }
}