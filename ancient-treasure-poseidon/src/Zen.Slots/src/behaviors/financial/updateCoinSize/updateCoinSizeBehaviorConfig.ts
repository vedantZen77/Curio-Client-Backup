module Zen.Slots {

    /**
     * Represents the configuration for an instance of the UpdateCoinSizeBehavior class.
     */
    export class UpdateCoinSizeBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( UpdateCoinSizeBehaviorConfig, UpdateCoinSizeBehavior, "updateCoinSize" ) );
}