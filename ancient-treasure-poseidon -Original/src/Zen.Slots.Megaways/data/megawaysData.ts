module Zen.Slots.Megaways {

    /**
     * Data keys for retrieving Megaways information.
     */
    export enum MegawaysData {

        /**
         * The height, in number of symbols, per each reel for this spin.
         */
        REEL_HEIGHTS = "Zen.Slots.Megaways.MegawaysData.REEL_HEIGHTS",

        /**
         * The height, in number of symbols, per each reel including the extension caused by the bonus reel(s).
         */
        EXTENDED_REEL_HEIGHTS = "Zen.Slots.Megaways.MegawaysData.EXTENDED_REEL_HEIGHTS",

        /**
         * The running ways count of each reel, based on the extended reel heights.
         */
        MEGAWAYS_COUNTS = "Zen.Slots.Megaways.MegawaysData.MEGAWAYS_COUNTS",
    }
}