module Zen.CasinoSystemAdapter.WinHistory {
    /**
     * Configuration information for the Win History API
     */
    export class WinHistoryConfiguration {

        /**
         * TRUE if win history requests are enabled
         */
        public enabled: boolean = true;

        /**
         * TRUE if provider should wait for "game ready" to make requests. 
         * Not waiting for "game ready" could potentially impact initial load.
         */
        public waitForGameReady: boolean = true;

        /**
         * The Module ID to use in all requests. Used to override the game's.
         */
        public requestModuleId: string;

        /**
         * Amount of time, in seconds, between "recent win" API requests. Zero disables.
         * Default is 30 seconds.
         */
        public recentWinInterval: number = 30.0;

        /**
         * Amount of time, in seconds, between "win summary" API requests. Zero disables.
         * Default is 10 minutes
         */
        public winSummaryInterval: number = 600.0;

        /**
         * Dictionary of jackpot thresholds to determine "hotness".
         * Key is the unique jackpot ID
         */
        public hotnessThresholds: Dictionary<number> = {};

        /**
         * Array of ISO codes for currencies that support "hotness".
         * If the currently active currency is not in this list, jackpots will NEVER be hot.
         */
        public hotnessCurrencies: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public parseFeatureData( jsonConfiguration: any ): void {
            if ( Utilities.exists( jsonConfiguration.enabled ) ) {
                this.enabled = Boolean( jsonConfiguration.enabled );
            }

            if ( Utilities.exists( jsonConfiguration.waitForGameReady ) ) {
                this.waitForGameReady = Boolean( jsonConfiguration.waitForGameReady );
            }
        }
    }
}