module Zen.Slots {

    /**
     * Enumeration of data keys that can be requested from, among other places, the game service adapter
     *
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
     */
    export enum GameServiceData {

        /**
         * Get the current game state
         * @type {string}
         */
        GAME_STATE = "Service.GameState",

        /**
         * Transaction ID of the last request
         */
        TRANSACTION_ID = "Service.TransactionID",

        /**
         * Returns a token value from the GameServiceAdapter
         * @type {string} the ID of the token to get
         */
        TOKEN = "Service.Token",

        /**
         * Returns the purchase option collection
         * @type {IPurchaseOptionCollection}
         */
        PURCHASE_OPTION_COLLECTION = "Service.PurchaseOptionCollection",

        /**
         * Returns a wager token dictionary from the GameServiceAdapter.
         * Parameter MUST be the bet size being requested.
         * @type {Dictionary<string>} Dictionary of all the tokens in the wager set
         */
        WAGER_TOKEN = "Service.WagerToken",

        /**
         * Returns either a collection or a value from the "featureInfo" section in the service config
         */
        FEATURE_INFO = "Service.FeatureInfo",

        /**
         * Returns TRUE if the player has played before
         * @type {boolean}
         */
        HAS_PLAYED_BEFORE = "Service.HasPlayedBefore",

        /**
         * TRUE if the last major packet response was a refresh
         * @type {boolean}
         */
        IN_REFRESH_STATE = "Service.InRefreshState",

        /**
         * The name of the gaming system... either "veyron" or "forge"
         * @type {string}
         */
        GAMING_SYSTEM = "Zen.Slots.GameServiceData.GAMING_SYSTEM",
    }
}