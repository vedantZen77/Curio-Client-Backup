module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Collection of win summary period codes supported by API
     */
    export enum WinHistoryMessage {

        /**
         * Internal message : Recent win response received
         */
        INTERNAL_RECENT_WIN_RESPONSE = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.INTERNAL_RECENT_WIN_RESPONSE",

        /**
         * Internal message : Win summary response received
         */
        INTERNAL_WIN_SUMMARY_RESPONSE = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.INTERNAL_WIN_SUMMARY_RESPONSE",

        /**
         * Recent win information was updated
         * Sent as a standalone message and also suffixed with a ":[progressiveId]" per jackpot
         */
        RECENT_WINS_UPDATED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.RECENT_WINS_UPDATED",

        /**
         * Win summary information was updated
         * Sent as a standalone message and also suffixed with a ":[progressiveId]:[period]" per jackpot
         */
        WIN_SUMMARY_UPDATED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.WIN_SUMMARY_UPDATED",

        /**
         * Both recent win information and win summary information have been updated at least once.
         */
        ON_WIN_INFO_POPULATED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.ON_WIN_INFO_POPULATED",

        /**
         * Hotness changed for at least one jackpot
         * Sent as a standalone message and also suffixed with a ":[progressiveId]" per jackpot
         */
        ON_HOTNESS_CHANGED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.ON_HOTNESS_CHANGED",

        /**
         * Hotness activated for a jackpot
         * Sent suffixed with a ":[progressiveId]" per jackpot
         */
        ON_HOTNESS_ACTIVATED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.ON_HOTNESS_ACTIVATED",

        /**
         * Hotness deactivated for a jackpot
         * Sent suffixed with a ":[progressiveId]" per jackpot
         */
        ON_HOTNESS_DEACTIVATED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.ON_HOTNESS_DEACTIVATED",

        /**
         * Update all hotness tiers with their current states.
         * Sends ON_HOTNESS_ACTIVATED and ON_HOTNESS_DEACTIVATED messages accordingly.
         */
        DO_HOTNESS_UPDATE = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryMessage.DO_HOTNESS_UPDATE"
    }
}
