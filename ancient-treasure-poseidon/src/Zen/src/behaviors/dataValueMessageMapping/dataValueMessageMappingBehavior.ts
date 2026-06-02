module Zen {

    /**
     * Outputs messages based on a value in the data manager when triggered.
     */
    export class DataValueMessageMappingBehavior extends TriggerOnMessageBehavior {

        /** Casted config. */
        protected _config: DataValueMessageMappingBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DataValueMessageMappingBehaviorConfig ) {
            super( config );

            this._config = config as DataValueMessageMappingBehaviorConfig;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new DataValueMessageMappingBehavior( this._config as DataValueMessageMappingBehaviorConfig );
        }

        /**
         * Sends out the appropriate message(s) based on the value of the data manager property.
         * @param parcel The incoming message parcel.
         */
        public trigger( parcel: any ): void {
            super.trigger( parcel );

            // Grab the messages for the current data value.
            let data: number = DataManager.getValue( this._config.dataManagerProperty );
            let messages: string[] = this._config.dataValueMessageMapping[data];

            // If we found any messages for this data value, post them.
            if ( Utilities.existsAny( messages ) ) {
                Message.postAllPriority( messages );
            }
        }
    }
}