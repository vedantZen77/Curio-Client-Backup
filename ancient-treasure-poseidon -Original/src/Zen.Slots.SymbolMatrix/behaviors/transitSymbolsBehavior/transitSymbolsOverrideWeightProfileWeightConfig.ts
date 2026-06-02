module Zen.Slots {

    /** Contains the name of a weight profile and the weight used when selecting among multiple overriding weight profiles. */
    export class TransitSymbolsOverrideWeightProfileWeightConfig {

        /** The name of the weight profile. */
        public weightProfile: string;

        /** The weight for this weight profile, used when selecting among multiple weight profiles. */
        public weight: number;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.weightProfile ) ) {
                this.weightProfile = jsonConfiguration.weightProfile;
            }

            if ( Utilities.exists( jsonConfiguration.weight ) ) {
                this.weight = Number( jsonConfiguration.weight );
            }
        }
    }
}