module Zen.Slots {

    /** Configuration for specifying how symbol sequences should be overridden for particular reel sets and transit profiles */
    export class TransitSymbolsOverrideSymbolSequenceProfileConfig {

        /**
         * The name of the reel set.  If the name of the reel set in the packet matches this reel set, and the transit profile
         * matches the configured transitProfile (below), then the symbolSequenceProfileWeights (below) apply and are used to select
         * an override symbol sequence.
         */
        public spinResultReelSet: string;

        /**
         * The name of the transit profile.  If the name of the reel set in the packet matches spinResultReelSet (above), and the transit profile
         * matches this configured transitProfile, then the symbolSequenceProfileWeights (below) apply and are used to select
         * an override symbol sequence.
         */
        public transitProfile: string;

        /**
         * An array of symbol sequence names and their associated weights.  If the reel set and transit profile above match, these weights apply
         * and are used to select an override symbol sequence.
         */
        public symbolSequenceProfileWeights: TransitSymbolsOverrideSymbolSequenceProfileWeightConfig[];

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.spinResultReelSet ) ) {
                this.spinResultReelSet = jsonConfiguration.spinResultReelSet;
            }

            if ( Utilities.exists( jsonConfiguration.transitProfile ) ) {
                this.transitProfile = jsonConfiguration.transitProfile;
            }

            if ( Utilities.exists( jsonConfiguration.symbolSequenceProfileWeights ) ) {
                this.symbolSequenceProfileWeights = [];
                for ( let jsonWeight of jsonConfiguration.symbolSequenceProfileWeights ) {
                    let weight = new TransitSymbolsOverrideSymbolSequenceProfileWeightConfig();
                    weight.populateFromJson( jsonWeight );
                    this.symbolSequenceProfileWeights.push( weight );
                }
            }
        }
    }
}