module Zen {

    /**
     * Represents the configuration of a base filter
     */
    export abstract class BaseFilterComponentConfig extends BaseComponentConfig {

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }
}