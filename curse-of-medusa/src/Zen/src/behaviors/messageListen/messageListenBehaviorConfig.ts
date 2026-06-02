module Zen {

    /**
     * Represents the configuration for a message listen behavior.
     */
    export class MessageListenBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The message code to be listened for.
         */
        public code: string;

        /**
         * A collection of the names of behaviors which should be triggered when the configured message is recieved.
         */
        public triggeredBehaviors: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.code === undefined ) {
                throw new Error( "MessageListenBehaviorConfig requires field named 'code' to be defined." );
            }
            this.code = jsonConfiguration.code;

            if ( jsonConfiguration.triggeredBehaviors !== undefined ) {
                this.triggeredBehaviors = jsonConfiguration.triggeredBehaviors as string[];
            } else {
                throw new Error( "MessageListenBehaviorConfig requires property 'triggeredBehaviors' to be defined." );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageListenBehaviorConfig, MessageListenBehavior, "messageListen" ) );
}