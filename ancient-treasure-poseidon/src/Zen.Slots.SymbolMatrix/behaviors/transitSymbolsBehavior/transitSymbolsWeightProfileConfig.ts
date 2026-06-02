module Zen.Slots {

    /** The configuration for a weight profile for transiting symbols. */
    export class TransitSymbolsWeightProfileConfig {

        /** The default weight that each index of the symbol sequence should have. */
        public defaultWeightForSymbolSequenceIndices: number;

        /** A list of symbol sequence configs that are used to adjust the weights */
        public symbolSubsequences: TransitSymbolsSymbolSubsequenceConfig[];

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.defaultWeightForSymbolSequenceIndices ) ) {
                this.defaultWeightForSymbolSequenceIndices = Number( jsonConfiguration.defaultWeightForSymbolSequenceIndices );
            }

            if ( Utilities.exists( jsonConfiguration.symbolSubsequences ) ) {
                this.symbolSubsequences = [];
                for ( let jsonProfile of jsonConfiguration.symbolSubsequences ) {
                    let profile = new TransitSymbolsSymbolSubsequenceConfig();
                    profile.populateFromJson( jsonProfile );
                    this.symbolSubsequences.push( profile );
                }
            }
        }
    }
}