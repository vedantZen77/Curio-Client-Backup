/// <reference path="../triggerOnMessage/triggerOnMessageBehaviorConfig.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the SetPositionOnMessageBehavior class.
     */
    export class SetPositionOnMessageBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }

    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new BehaviorFactory(
        SetPositionOnMessageBehaviorConfig, SetPositionOnMessageBehavior, "setPositionOnMessage" ) );
}