module Zen.Slots {

    /** The configuration for a transit profile. */
    export class TransitSymbolsTransitProfileConfig {

        /** The cell index that the transit should pass through. */
        public transitCellIndex: number;

        /** The id of the reel strip, used to key into the encrypted reel data. */
        public reelStripId: number;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.transitCellIndex ) ) {
                this.transitCellIndex = Number( jsonConfiguration.transitCellIndex );
            }

            if ( Utilities.exists( jsonConfiguration.reelStripId ) ) {
                this.reelStripId = Number( jsonConfiguration.reelStripId );
            }
        }
    }
}