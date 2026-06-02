module Zen {

    /**
     * Represents the configuration for a message logger behavior.
     */
    export class MessageLoggerBehaviorConfig extends Zen.BaseBehaviorConfig {

        /* DEBUG_START */
        /**
         * (Optional) Whether messages should be logged when they are received.  Default: true
         */
        public enabled = true;

        /**
         * (Optional) A label to prepend before the logged messages (useful for filtering in the console).
         * This label also gets added to the object logged for the parcel.  Default: empty string
         */
        public label = "";

        /**
         * (Optional) Whether the message's parcel should also be logged when a message
         * is received and logged.  Default: false
         */
        public logParcel = false;

        /**
         * (Optional) Whether the stack trace of the call to post the message should also be logged when the message
         * is received and logged.  Default: false
         */
        public logStackTrace = false;

        /**
         * (Required) The message codes to log.
         */
        public codes: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.enabled ) ) {
                this.enabled = Boolean( jsonConfiguration.enabled );
            }

            if ( Utilities.exists( jsonConfiguration.label ) ) {
                this.label = jsonConfiguration.label;
            }

            if ( Utilities.exists( jsonConfiguration.logParcel ) ) {
                this.logParcel = Boolean( jsonConfiguration.logParcel );
            }

            if ( Utilities.exists( jsonConfiguration.logStackTrace ) ) {
                this.logStackTrace = Boolean( jsonConfiguration.logStackTrace );
            }

            if ( Utilities.exists( jsonConfiguration.codes ) ) {
                this.codes = jsonConfiguration.codes;
            } else {
                throw new Error( "MessageLoggerBehaviorConfig requires field named 'codes' to be defined." );
            }
        }
        /* DEBUG_END */
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageLoggerBehaviorConfig, MessageLoggerBehavior, "messageLogger" ) );
}