module Zen.Slots {

    /**
     * Represents the configuration for a specific counter.
     */
    export class ProgressiveCounterConfig {

        /** The identifier for this counter. */
        public id: string;

        /** The message code to be sent when the value is updated for this counter. */
        public valueUpdateMessageCode: string;

        /**
         * Populates this config from the provided JSON object.
         * @param jsonConfiguration The JSON configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( Utilities.exists( jsonConfiguration.id ) ) {
                this.id = String( jsonConfiguration.id );
            } else {
                throw new MissingConfigFieldError( this, "ProgressiveCounterConfig", "id" );
            }

            if ( Utilities.exists( jsonConfiguration.valueUpdateMessageCode ) ) {
                this.valueUpdateMessageCode = String( jsonConfiguration.valueUpdateMessageCode );
            } else {
                throw new MissingConfigFieldError( this, "ProgressiveCounterConfig", "valueUpdateMessageCode" );
            }
        }
    }
}