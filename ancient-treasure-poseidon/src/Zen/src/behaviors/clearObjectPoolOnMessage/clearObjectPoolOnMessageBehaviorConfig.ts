/// <reference path="../triggerOnMessage/triggerOnMessageBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the ClearObjectPoolOnMessageBehavior class.
     */
    export class ClearObjectPoolOnMessageBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Name of the object pool to clear
         */
        public objectPoolName: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.objectPoolName ) ) {
                this.objectPoolName = jsonConfiguration.objectPoolName;
            } else {
                throw new Error( "ClearObjectPoolOnMessageBehavior: You must supply an objectPoolName" );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new BehaviorFactory(
        ClearObjectPoolOnMessageBehaviorConfig, ClearObjectPoolOnMessageBehavior, "clearObjectPoolOnMessage" ) );
}