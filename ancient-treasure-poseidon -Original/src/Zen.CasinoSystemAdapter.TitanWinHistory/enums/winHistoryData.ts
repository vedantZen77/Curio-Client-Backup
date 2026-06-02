module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Data manager keys for win history data
     */
    export enum WinHistoryData {

        /**
         * Returns TRUE if the win history API is enabled
         * 
         * @returns {boolean} TRUE if win history API is enabled
         */
        ENABLED = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.ENABLED",

        /**
         * Returns TRUE if the jackpot is "hot"
         * 
         * @returns {boolean} TRUE if jackpot is "hot"
         */
        IS_HOT = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.IS_HOT",

        /**
         * Returns the highest win
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The highest win for the given progressive ID
         */
        HIGHEST_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.HIGHEST_WIN",

        /**
         * Returns the total win
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The total win for the given progressive ID
         */
        TOTAL_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.TOTAL_WIN",

        /**
         * Returns the previous win
         * 
         * @param {number} progressiveId the progressive ID to get data for
         * @returns {number} The previous win for the given progressive ID
         */
        PREVIOUS_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.PREVIOUS_WIN",

        /**
         * Returns the number of days since the last win
         * 
         * @param {number} progressiveId the progressive ID to get data for
         * @returns {number} The number of days since the last win for the given progressive ID
         */
        DAYS_SINCE_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.DAYS_SINCE_WIN",

        /**
         * Returns the average number of days since the last win
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The average number of days since the last win for the given progressive ID
         */
        AVERAGE_DAYS_SINCE_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.AVERAGE_DAYS_SINCE_WIN",

        /**
         * Returns the number of minutes since the last win
         * 
         * @param {number} progressiveId the progressive ID to get data for
         * @returns {number} The number of minutes since the last win for the given progressive ID
         */
        MINUTES_SINCE_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.MINUTES_SINCE_WIN",

        /**
         * Returns the average number of minutes since the last win
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The average number of minutes since the last win for the given progressive ID
         */
        AVERAGE_MINUTES_SINCE_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.AVERAGE_MINUTES_SINCE_WIN",

        /**
         * Returns the average win amount
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The number of days since the last win for the given progressive ID
         */
        AVERAGE_WIN = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.AVERAGE_WIN",

        /**
         * Returns the number of wins in the last given range
         * 
         * @param {WinHistoryDateRangeRequest} request Request information to get win information in a date range
         * @returns {number} The number of days since the last win for the given progressive ID
         */
        WINS_IN_DATE_RANGE = "Zen.CasinoSystemAdapter.WinHistory.WinHistoryData.WINS_IN_DATE_RANGE",
    }
}