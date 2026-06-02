module Zen.Slots.Maxways {
  /**
   * Data keys for retrieving Maxways information.
   */
  export enum MaxwaysData {
    /**
     * The height, in number of symbols, per each reel for this spin.
     */
    REEL_HEIGHTS = "Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS",

    /**
     * The height, in number of symbols, per each reel including the extension caused by the bonus reel(s).
     */
    EXTENDED_REEL_HEIGHTS = "Zen.Slots.Maxways.MaxwaysData.EXTENDED_REEL_HEIGHTS",

    /**
     * The running ways count of each reel, based on the extended reel heights.
     */
    MAXWAYS_COUNTS = "Zen.Slots.Maxways.MaxwaysData.MAXWAYS_COUNTS",
  }
}
