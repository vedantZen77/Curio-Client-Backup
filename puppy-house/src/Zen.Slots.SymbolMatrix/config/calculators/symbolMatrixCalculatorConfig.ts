module Zen.Slots {

    /**
     * Configuration for a SymbolMatrixCalculator.
     */
    export class SymbolMatrixCalculatorConfig {

        /**
         * Calculator type.
         */
        public type: string;

        /**
         * Populates this configuration object from the input JSON.
         * @param jsonConfiguration
         */
        public populateFromJson( jsonConfiguration: any ): void {

            // Type
            if ( Utilities.exists( jsonConfiguration.type ) ) {
                this.type = jsonConfiguration.type;
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "type" );
            }
        }

    }

}