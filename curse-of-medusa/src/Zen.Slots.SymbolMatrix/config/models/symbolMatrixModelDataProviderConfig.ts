module Zen.Slots {

    /**
     * Configuration for a SymbolMatrixModelDataProvider.
     */
    export class SymbolMatrixModelDataProviderConfig {

        /**
         * Model type.
         */
        public type: string;

        /**
         * Model name.
         */
        public name: string;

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

            // Name -- if not defined, will use type
            if ( Utilities.exists( jsonConfiguration.name ) ) {
                this.name = jsonConfiguration.name;
            } else {
                this.name = this.type;
            }
        }

    }

}