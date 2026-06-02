module Zen {

    /**
     * Keys for custom analytics data
     */
    export enum AnalyticsKeys {

        /**
         * Game Ready: Zen Version
         */
        GAME_READY_ZEN_VERSION = "GameReady:ZenVersion",

        /**
         * Game Ready: Game Version
         */
        GAME_READY_GAME_VERSION = "GameReady:GameVersion",

        /**
         * Game Ready: Calculated load time
         */
        GAME_READY_LOAD_TIME = "GameReady:LoadTime",

        /**
         * Game Ready: screen size (width x height x pixel depth)
         */
        GAME_READY_SCREEN_SIZE = "GameReady:ScreenSize",

        /**
         * Game Ready: device browser
         */
        GAME_READY_DEVICE_BROWSER = "GameReady:DeviceBrowser",

        /**
         * Game Ready: device type
         */
        GAME_READY_DEVICE_TYPE = "GameReady:DeviceType",

        /**
         * Game Ready: operating system
         */
        GAME_READY_DEVICE_OS = "GameReady:DeviceOS",

        /**
         * Game Ready: whether running in "low spec" mode
         */
        GAME_READY_IS_LOW_SPEC = "GameReady:IsLowSpec",

        /**
         * Autoplay Selected: spins
         */
        AUTOPLAY_SELECTED_SPINS = "AutoplaySelected:Spins",

        /**
         * Spin Request: orientation
         */
        SPIN_REQUEST_ORIENTATION = "SpinRequest:Orientation",

        /**
         * Spin Request: spin button position
         */
        SPIN_REQUEST_SPIN_BUTTON_POSITION = "SpinRequest:SpinButtonPosition",

        /**
         * Spin Request: mute all sounds
         */
        SPIN_REQUEST_MUTE_ALL_SOUNDS = "SpinRequest:MuteAllSounds",

        /**
         * Spin Request: is free games
         */
        SPIN_REQUEST_IS_FREEGAMES = "SpinRequest:IsFreeGames",

        /**
         * Spin Request: bet last set from
         */
        SPIN_REQUEST_BET_LAST_SET_FROM = "SpinRequest:BetLastSetFrom",

        /**
         * Spin Request: spin last started from
         */
        SPIN_REQUEST_SPIN_ORIGIN = "SpinRequest:SpinOrigin",

        /**
         * Spin Request: quickspin last set from
         */
        SPIN_REQUEST_QUICKSPIN_LAST_SET_FROM = "SpinRequest:QuickspinLastSetFrom",

        /**
         * Spin Request: game mode
         */
        SPIN_REQUEST_GAME_MODE = "SpinRequest:GameMode",

        /**
         * Stop Request: stop last sent from
         */
        STOP_REQUEST_STOP_ORIGIN = "StopRequest:StopOrigin"
    }
}