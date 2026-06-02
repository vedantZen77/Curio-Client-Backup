module Zen.Slots {

    /**
     * Enumeration of data keys related to free games
     */
    export enum FreeGamesData {
        /**
         * The current free game offer
         * @type {Zen.Slots.IFreeGameInfo}
         */
        CURRENT_OFFER = "FreeGames.CurrentOffer",

        /**
         * The list of free games offers
         * @type {Zen.Slots.IFreeGameInfo[]}
         */
        OFFER_LIST = "FreeGames.OfferList",
    }
}