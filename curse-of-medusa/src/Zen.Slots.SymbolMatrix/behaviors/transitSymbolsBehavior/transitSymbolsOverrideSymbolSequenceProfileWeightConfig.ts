module Zen.Slots {

    /** Contains the name of a symbol sequence and the weight used when selecting among multiple overriding symbol sequences. */
    export class TransitSymbolsOverrideSymbolSequenceProfileWeightConfig {

        /** The name of the symbol sequence profile. */
        public symbolSequenceProfile: string;

        /** The weight for this symbol sequence, used when selecting among multiple sequences. */
        public weight: number;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.symbolSequenceProfile ) ) {
                this.symbolSequenceProfile = jsonConfiguration.symbolSequenceProfile;
            }

            if ( Utilities.exists( jsonConfiguration.weight ) ) {
                this.weight = Number( jsonConfiguration.weight );
            }
        }
    }
}