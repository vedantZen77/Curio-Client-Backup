module Zen {

    /**
     * Represents the configuration for an instance of the DataValueMessageMappingBehavior class.
     */
    export class DataValueMessageMappingBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /** The fields in config which this behavior requires. */
        private _requiredFields: string[] = [
            "dataManagerProperty",
            "dataValueMessageMapping"
        ];

        /** The data manager property name to query. */
        public dataManagerProperty: string;

        /** The messages that will be sent out based on the value of the data. */
        public dataValueMessageMapping: Dictionary<string[]>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory(
        DataValueMessageMappingBehaviorConfig, DataValueMessageMappingBehavior, "dataValueMessageMapping" ) );
}