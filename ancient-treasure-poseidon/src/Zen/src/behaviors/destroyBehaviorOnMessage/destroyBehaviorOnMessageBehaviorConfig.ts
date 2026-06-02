/// <reference path="../triggerOnMessage/triggerOnMessageBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the DestroyBehaviorOnMessageBehavior class.
     */
    export class DestroyBehaviorOnMessageBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * List of behaviors to destroy when message is received
         */
        public behaviorNames: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.behaviorNames ) ) {
                for ( let name of jsonConfiguration.behaviorNames ) {
                    this.behaviorNames.push( name );
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( DestroyBehaviorOnMessageBehaviorConfig,
        DestroyBehaviorOnMessageBehavior,
        "destroyBehaviorOnMessage" ) );
}