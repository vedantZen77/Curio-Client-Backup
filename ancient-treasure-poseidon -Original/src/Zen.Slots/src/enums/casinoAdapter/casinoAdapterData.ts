module Zen.Slots {

    /**
     * Data manager keys specific to the casino adapter
     * (formerly "VClient..." tags)
     */
    export enum CasinoAdapterData {
        /**
         * The publisher ID
         */
        PUBLISHER_ID = "CasinoAdapter.PublisherID",

        /**
         * The game's module ID, under which it is launched
         */
        MODULE_ID = "CasinoAdapter.ModuleID",

        /**
         * The game's client ID, under which it is launched
         */
        CLIENT_ID = "CasinoAdapter.ClientID",

        /**
         * TRUE if "win real money" is enabled
         * @type {boolean}
         */
        PLAY_FOR_REAL_ENABLED = "CasinoAdapter.PlayForReal",

        /**
         * The current currency's ISO code
         */
        CURRENCY_ISO_CODE = "CasinoAdapter.CurrencyISOCode",

        /**
         * Returns the type of API integration, either "V" or "Titan"
         */
        API_TYPE = "CasinoAdapter.APIType",

        /**
         * Returns the API reference. Used by external libraries to get the API call
         * so they can call Titan directly (such as the Win History system)
         *
         * In Titan, returns a direct reference to the "gameApi" collection.
         * In V, this doesn't return anything because you shouldn't be doing that.
         */
        API_REFERENCE = "CasinoAdapter.APIReference",
    }
}