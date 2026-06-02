/// <reference path="../triggerOnMessage/triggerOnMessageBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the ReplaceTextOnMessageBehaviorConfig class. 
     */
    export class ReplaceTextOnMessageBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * The names of behaviors to be triggered when this behavior recieves a message.
         */
        public triggeredBehaviors: string[] = [];

        /**
         * Optional: A list of string property names to run localize on
         */
        public stringPropertyNames: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.stringPropertyNames !== undefined ) {
                // for ( let i = 0; i < jsonConfiguration.stringPropertyNames.length; i++ ) {
                for ( let propName of jsonConfiguration.stringPropertyNames ) {
                    this.stringPropertyNames.push( String( propName ) );
                }
            } else {
                this.stringPropertyNames.push( "text" );
            }

            if ( Utilities.exists( jsonConfiguration.triggeredBehaviors ) ) {
                if ( jsonConfiguration.triggeredBehaviors.length > 0 ) {
                    let count: number = jsonConfiguration.triggeredBehaviors.length;
                    for ( let i = 0; i < count; i++ ) {
                        this.triggeredBehaviors.push( jsonConfiguration.triggeredBehaviors[i] );
                    }
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ReplaceTextOnMessageBehaviorConfig,
        ReplaceTextOnMessageBehavior, "replaceTextOnMessage" ) );
}