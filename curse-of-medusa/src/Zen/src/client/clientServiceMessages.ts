module Zen {
    /**
     * Collection of message IDs used by client integrations and both the client and server manager
     */
    export enum ClientServiceMessage {
        /**
         * Message sent when the game needs to request a packet
         */
        SEND_PACKET = "ClientManager.SendPacket",

        /**
         * Message sent when a client is registered
         */
        CLIENT_REGISTERED = "ClientManager.ClientRegistered",

        /**
         * Message sent to preload all assets
         */
        PRELOAD_ASSETS = "ClientManager.PreloadAssets",

        /**
         * Message sent when game is "ready"
         */
        GAME_READY = "ClientManager.GameReady",

        /**
         * Message sent when a game round starts
         * @deprecated Phased out for Titan
         */
        GAMEPLAY_START = "ClientManager.GameplayStart",
        
        /**
         * Message sent when a game round stops
         * @deprecated Phased out for Titan
         */
        GAMEPLAY_STOP = "ClientManager.GameplayStop",

        /**
         * Message sent when a game round is completed
         * @deprecated Phased out for Titan
         */
        GAMEPLAY_ROUND_COMPLETE = "ClientManager.GameplayRoundComplete",

        /**
         * Message sent to define a game's "busy" state
         * @type {boolean} TRUE if game is "busy"
         * @deprecated Phased out for Titan
         */
        GAMEPLAY_BUSY = "ClientManager.GameplayBusy",

        /**
         * Message sent when the refresh packet is parsed and ready
         */
        REFRESH_COMPLETE = "ClientManager.RefreshComplete",

        /**
         * Message sent when a fatal error is generated through a request response
         */
        FATAL_ERROR = "ClientManager.FatalError",

        /**
         * Message sent when the "insufficient funds" dialog should be shown
         */
        INSUFFICIENT_FUNDS_ERROR = "ClientManager.InsufficientFundsError",

        /**
         * Message sent whenever we need to show a server dialog through the game client
         */
        SHOW_SERVER_DIALOG = "ClientManager.ShowServerDialog",

        /**
         * Message sent when all the core assets are loaded
         */
        CORE_ASSETS_LOADED = "ClientManager.CoreAssetsLoaded",

        /**
         * Message sent when the menus are opened
         */
        MENU_OPENED = "ClientManager.MenuOpened",

        /**
         * Message sent when the menus are closed
         */
        MENU_CLOSED = "ClientManager.MenuClosed",

        /**
         * Message sent when the "initial load" is complete. Usually means remove the casino system's splash screen
         */
        INITIAL_LOAD_COMPLETE = "ClientManager.InitialLoadComplete",

        /**
         * Message sent when the game load is complete and the game can actually be played
         */
        LOAD_COMPLETE = "ClientManager.LoadComplete",

        /**
         * Message sent when the client should register a game's "first interaction".
         * For example, this is sent when the feature screen's "continue" button is pressed.
         */
        FIRST_INTERACTION = "ClientManager.FirstInteraction",


        /**
         * Message sent when the feature buy option is triggered
         */
        FEATURE_BUY_TRIGGERED = "ClientManager.FeatureBuyTriggered"
    }
}