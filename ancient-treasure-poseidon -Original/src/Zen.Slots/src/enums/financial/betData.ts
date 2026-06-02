module Zen.Slots {

    /**
     * Enumeration of data keys related to bet settings that can be requested from the game service adapter
     * or set within the casino system adapter
     *
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.BetData.COIN_SIZE );
     */
    export enum BetData {

        /**
         * The current coin size
         * @type {number}
         */
        COIN_SIZE = "Bet.CoinSize",

        /**
         * The current number of coins
         * @type {number}
         */
        NUM_COINS = "Bet.NumCoins",

        /**
         * The current minimum number of coins
         * @type {number}
         */
        MIN_COINS = "Bet.MinCoins",

        /**
         * The current maximum number of coins
         * @type {number}
         */
        MAX_COINS = "Bet.MaxCoins",

        /**
         * Numeric array of valid coin sizes
         * @type {number[]}
         */
        VALID_COIN_SIZES = "Bet.ValidCoinSizes",

        /**
         * Numeric array of valid side bet values
         * @type {number[]}
         */
        VALID_SIDE_BETS = "Bet.ValidSideBets",

        /**
         * Returns whether the bet model is for a "Lines" or a "Ways" game
         * @type {string}
         */
        GAME_TYPE = "Bet.GameType",

        /**
         * In a "ways" game, returns the number of possible win permutations
         * In a "lines" game, this returns "undefined"
         * @type {number}
         */
        WAYS_AMOUNT = "Bet.WaysAmount",

        /**
         * In a "lines" game, this returns the current number of paylines
         * In a "ways" game, this returns "undefined"
         * @type {number}
         */
        PAYLINES = "Bet.Paylines",

        /**
         * The current Offer ID associated with the bet (used by free games)
         * @type {string}
         */
        OFFER_ID = "Bet.OfferID",

        /**
         * The current bet size (coin size * number of coins * paylines); should be READ ONLY
         * @type {number}
         */
        BET_SIZE = "Bet.BetSize",

        /**
         * The index of the current coin size index within the valid coin sizes.
         * @type {number}
         */
        COIN_SIZE_INDEX = "Bet.CoinSizeIndex",

        /**
         * The current bet settings
         * @type {IBetData}
         */
        CURRENT_BET = "Bet.CurrentBet",

        /**
         * The current side bet
         * @type {number}
         */
        CURRENT_SIDE_BET = "Bet.CurrentSideBet",

        /**
         * The current purchase option index
         * @type {number}
         */
        CURRENT_PURCHASE_OPTION_INDEX = "Bet.CurrentPurchaseOptionIndex",

        /**
         * Array of bet values
         * @type {IBetData[]}
         */
        BET_VALUES = "Bet.Values",

        /**
         * Subset of bet values, used by UI
         * @type {IBetData[]}
         */
        BET_VALUES_UI = "Bet.ValuesUI",

        /**
         * Whether the current bet is the minimum bet or bot
         */
        MIN_BET = "Bet.IsMinBet",

        /**
         * Whether the current bet is the maximum bet or bot
         */
        MAX_BET = "Bet.IsMaxBet",

        /**
         * Returns TRUE if the current bet settings are valid
         */
        IS_BET_VALID = "Bet.IsBetValid",

        /**
         * The original bet from packet.  Not altered if the user changes bet settings.
         * @type {number}
         */
        ORIGINAL_BET = "Bet.OriginalBet",
        
        /**
         * The last known wager, necessary for Titan integration
         * @type {number}
         */
        LAST_KNOWN_WAGER = "Bet.LastKnownWager",
    }
}