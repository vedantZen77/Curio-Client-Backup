module Zen {

    /**
     * Represents the configuration for a message post behavior.
     */
    export class MessagePostBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The message code to be sent.
         */
        public code: string;

        /**
         * The message parcel to be sent.
         */
        public parcel: any;

        /**
         * Indicates if this message should be processed immediately. Optional. Default: false
         */
        public isPriority: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.code === undefined ) {
                throw new Error( "MessagePostBehaviorConfig requires field named 'code' to be defined." );
            }
            this.code = jsonConfiguration.code;

            if ( jsonConfiguration.parcel !== undefined ) {
                this.parcel = jsonConfiguration.parcel;
            }

            if ( jsonConfiguration.postType === MessagePostType.POST_PRIORITY ) {
                this.isPriority = true;
            }

            if ( jsonConfiguration.isPriority !== undefined ) {
                throw new Error( "MessagePostBehaviorConfig field 'isPriority' is deprecated.  Convert to a postType field." );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessagePostBehaviorConfig, MessagePostBehavior, "messagePost" ) );
}