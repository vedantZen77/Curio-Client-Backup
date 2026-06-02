module Zen {

    /**
     * Messages that are sent from tracked toggles, or used to send data
     */
    export enum AnalyticsMessages {

        /**
         * Send "game ready" statistics
         */
        ANALYTICS_GAME_READY = "Analytics:GameReady",

        /**
         * Gather and send spin request data
         */
        ANALYTICS_SEND_SPIN_REQUEST_DATA = "Analytics:SendSpinRequestData",

        /**
         * Gather and send spin request data
         */
        ANALYTICS_SEND_QUICK_STOP_REQUEST_DATA = "Analytics:SendQuickStopRequestData",

        /**
         * Bet last set from the bottom bar (the + or - buttons)
         */
        ANALYTICS_BET_LAST_FROM_BOTTOM = "Analytics:BetLastFromBottom",

        /**
         * Bet last set from the max bet button
         */
        ANALYTICS_BET_LAST_FROM_MAX = "Analytics:BetLastFromMax",

        /**
         * Bet last set from the menu
         */
        ANALYTICS_BET_LAST_FROM_MENU = "Analytics:BetLastFromMenu",

        /**
         * Bet last set from the max bet button in the bet panel
         */
        ANALYTICS_BET_LAST_FROM_MENU_MAX = "Analytics:BetLastFromMenuMax",

        /**
         * Quickspin last set from the bottom bar
         */
        ANALYTICS_QUICKSPIN_LAST_FROM_BOTTOM = "Analytics:QuickspinLastFromBottom",

        /**
         * Quickspin last set from the menu
         */
        ANALYTICS_QUICKSPIN_LAST_FROM_MENU = "Analytics:QuickspinLastFromMenu",

        /**
         * Quick stop last sent by pressing the spin button
         */
        ANALYTICS_STOP_ORIGIN_BUTTON = "Analytics:StopOriginButton",

        /**
         * Quick stop last sent by pressing the spin button
         */
        ANALYTICS_STOP_ORIGIN_REELS = "Analytics:StopOriginReels",

        /**
         * Quick stop last sent by pressing the space button
         */
        ANALYTICS_STOP_ORIGIN_SPACE = "Analytics:StopOriginSpace",

        /**
         * Quick stopping only because of quick spin (if play also quick stops in another manner, that is sent instead)
         */
        ANALYTICS_STOP_ORIGIN_QUICK_SPIN = "Analytics:StopOriginQuickSpin",

        /**
         * Spin last sent by pressing the spin button
         */
        ANALYTICS_SPIN_ORIGIN_BUTTON = "Analytics:SpinOriginButton",

        /**
         * Spin last sent by pressing the spin button
         */
        ANALYTICS_SPIN_ORIGIN_REELS = "Analytics:SpinOriginReels",

        /**
         * Spin last sent by pressing the space key
         */
        ANALYTICS_SPIN_ORIGIN_SPACE = "Analytics:SpinOriginSpace",

        /**
         * Spin last sent by the autoplay feature
         */
        ANALYTICS_SPIN_ORIGIN_AUTOPLAY = "Analytics:SpinOriginAutoplay",

        /**
         * Information about the latest win.
         */
        ANALYTICS_WIN_DATA = "Analytics:WinData"
    }
}