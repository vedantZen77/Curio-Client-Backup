module Zen.Slots {

    /**
     * Enumeration of data keys related to client settings
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.ClientData.HAS_SOUND_CONTROLS );
     */
    export enum ClientData {

        /**
         * Returns the running Game ID (module ID + client ID)
         * @type {string}
         */
        GAME_ID = "Client.GameID",

        /**
         * Returns TRUE if sound options are available
         * @type {boolean}
         */
        HAS_SOUND_CONTROLS = "Client.HasSoundControls",

        /**
         * Returns the user type
         * @type {string}
         */
        USER_TYPE = "Client.UserType",

        /**
         * Returns TRUE if the user is in "practice" mode
         * @type {boolean}
         */
        IS_PRACTICE_MODE = "Client.PracticeMode",

        /**
         * Returns array of available menu items
         * @type {ISystemMenuItem[]}
         */
        MENU_OPTIONS = "Client.MenuOptions",

        /**
         * Returns TRUE if "quick spin" is an available option
         * *NOTE*: This does NOT mean whether it's turned on or off; it means whether the user is even allowed to set it.
         * @type {boolean}
         */
        QUICK_SPIN_AVAILABLE = "Client.QuickSpinAvailable",

        /**
         * Returns TRUE if "quick stop" is an available option
         * *NOTE*: This does NOT mean whether it's turned on or off; it means whether the user is even allowed to set it.
         * @type {boolean}
         */
        QUICK_STOP_AVAILABLE = "Client.QuickStopAvailable",

        /**
         * Returns the minimum spin time in seconds. "0" or "undefined" means no minimum.
         * @type {number}
         */
        MINIMUM_SPIN_TIME = "Client.MinimumSpinTime",

        /**
         * Returns TRUE if "responsible gaming" in the PAYTABLE should be enabled
         * 
         * This is a V thing, and is separate from the in game menu items
         * @type {boolean}
         */
        HAS_RESPONSIBLE_GAMING = "Client.HasResponsibleGaming",

        /**
         * Returns TRUE if lobby is available
         * 
         * This is a V thing, and is separate from the in game menu items
         * @type {boolean}
         */
        HAS_LOBBY = "Client.HasLobby",

        /**
         * Returns TRUE if "Powered by [Insert Name Here]" in the PAYTABLE should be disabled
         * @type {boolean}
         */
        STUDIO_DETAIL_ALLOWED = "Client.StudioDetailAllowed",

        /**
         * The current spin information
         * @type {SpinInformation}
         */
        SPIN_INFORMATION = "Client.SpinInformation",

        /**
         * The current spin method (based on spin information above)
         * @type {SpinMethod}
         */
        SPIN_METHOD = "Client.SpinMethod",

        /**
         * Returns TRUE if the casino system, or whatever the client container is, has an element that should be
         * blocking the UI
         * @type {boolean}
         */
        IS_UI_BLOCKED = "Client.IsUIBlocked",

        /**
         * TRUE if game should use alternate positions for items that may be affected by the Titan overlay
         */
        ALTERNATIVE_MENU_POSITION = "Zen.Slots.ClientData.ALTERNATIVE_MENU_POSITION",

        /**
         * TRUE when the feature buy menu is open (mirrors Game.General.Data.FEATURE_BUY_MENU_ACTIVE for convenience).
         */
        FEATURE_BUY_MENU_ACTIVE = "Client.FeatureBuyMenuActive",
    }
}