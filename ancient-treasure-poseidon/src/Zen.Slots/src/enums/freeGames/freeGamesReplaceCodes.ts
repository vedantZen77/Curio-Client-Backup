module Zen.Slots {

    /**
     * Represents replace codes used for free games.
     */
    export enum FreeGamesReplaceCodes {

        /**
         * The number of pay lines.
         */
        LINES = "Replace_FreeGames_Lines",

        /**
         * The pay lines label.
         */
        LINES_LABEL = "Replace_FreeGames_Lines_Label",

        /**
         * The number of coins.
         */
        COINS = "Replace_FreeGames_Coins",

        /**
         * The coins label.
         */
        COINS_LABEL = "Replace_FreeGames_Coins_Label",

        /**
         * The coin size (not formatted, so $0.20 would be 20)
         */
        COIN_SIZE = "Replace_FreeGames_CoinSize",

        /**
         * The bet size (not formatted, so $0.20 would be 20)
         */
        BET_SIZE = "Replace_FreeGames_BetSize",

        /**
         * The number of games remaining.
         */
        NUMBER_OF_GAMES = "FreeGames_NumGames",

        /**
         * Portion of the total winnings that will be deposited into the cash balance.
         */
        CASH_WINNINGS = "FreeGames_CashWinnings",

        /**
         * Portion of the total winnings that will be deposited into the bonus balance.
         */
        BONUS_WINNINGS = "FreeGames_BonusWinnings",

        /**
         * The free games identifier.
         */
        ID = "FreeGames_ID",

        /**
         * The free games identifier, but used elsewhere.
         */
        SESSION_ID = "FreeGames_SessionID",

        /**
         * The offer's expiration time.
         */
        EXPIRY_TIME = "FreeGames_ExpiryTime",
    }
}