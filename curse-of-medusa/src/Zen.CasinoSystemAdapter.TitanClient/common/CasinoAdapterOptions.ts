module Zen.CasinoSystemAdapter {

    /**
     * Enumeration of all the known relevant configuration options as provided by the casino adapter
     */
    export enum CasinoAdapterOptions {

        /**
         * The game's module ID
         * @type {number}
         */
        MODULE_ID = "CasinoAdapter:MODULE_ID",

        /**
         * The game's client ID (used by analytics, among other things)
         * @type {number}
         */
        CLIENT_ID = "CasinoAdapter:CLIENT_ID",

        /**
         * The game's client type ID (used by analytics)
         * @type {number}
         */
        CLIENT_TYPE_ID = "CasinoAdapter:CLIENT_TYPE_ID",

        /**
         * The game's casino ID (used by analytics)
         * @type {number}
         */
        CASINO_ID = "CasinoAdapter:CASINO_ID",

        /**
         * The user's hash (used by analytics)
         * @type {string}
         */
        USER_HASH = "CasinoAdapter:USER_HASH",

        /**
         * The user's type (used by analytics)
         * @type {string}
         */
        USER_TYPE = "CasinoAdapter:USER_TYPE",

        /**
         * The current currency ISO code
         * @type {number}
         */
        CURRENCY_ISO_CODE = "CasinoAdapter:CURRENCY_ISO_CODE",

        /**
         * The client version.
         * @type {string}
         */
        CLIENT_VERSION = "CasinoAdapter:CLIENT_VERSION",

        /**
         * The name of the lobby this game exists in.
         * @type {string}
         */
        LOBBY_NAME = "CasinoAdapter:LOBBY_NAME",

        /**
         * TRUE if sound controls are visible
         * @type {boolean}
         */
        HAS_SOUND_CONTROLS = "CasinoAdapter:HAS_SOUND_CONTROLS",

        /**
         * Returns TRUE if "playe protection" should be enabled
         * @type {boolean}
         */
        HAS_PLAYER_PROTECTION = "CasinoAdapter:HAS_PLAYER_PROTECTION",

        /**
         * Returns TRUE if "responsible gaming" in the PAYTABLE should be enabled
         * @type {boolean}
         */
        HAS_RESPONSIBLE_GAMING = "CasinoAdapter:HAS_RESPONSIBLE_GAMING",

        /**
         * Returns TRUE if banking is available
         * @type {boolean}
         */
        HAS_BANKING = "CasinoAdapter:HAS_BANKING",

        /**
         * Returns TRUE if lobby is available
         * @type {boolean}
         */
        HAS_LOBBY = "CasinoAdapter:HAS_LOBBY",

        /**
         * Returns TRUE if turorial should be disabled
         * @type {boolean}
         */
        DISABLE_TUTORIAL = "Client.DisableTutorial",

        /**
         * Returns TRUE if the bonus bubble is enabled
         */
        HAS_BONUS_BUBBLE = "CasinoAdapter.BonusBubble",

        /**
         * The publisher ID
         */
        PUBLISHER_ID = "CasinoAdapter:PUBLISHER_ID",

        /**
         * TRUE if "win real money" is enabled
         * @type {boolean}
         */
        PLAY_FOR_REAL_ENABLED = "CasinoAdapter:PLAY_FOR_REAL_ENABLED",

        /**
         * TRUE if this is executing as an iOS bundle
         * @type {boolean}
         */
        IS_IOS_NATIVE = "CasinoAdapter:IS_IOS_NATIVE",

        /**
         * The launch context, as provided by the game startup config provided by Titan
         * @type {string}
         */
        LAUNCH_CONTEXT = "CasinoAdapter:LAUNCH_CONTEXT",
    }
}
