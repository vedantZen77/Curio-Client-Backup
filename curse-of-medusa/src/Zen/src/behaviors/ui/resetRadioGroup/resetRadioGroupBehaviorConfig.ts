module Zen {

    /**
     * Represents the configuration for an instance of the ResetRadioGroupBehavior class.
     */
    export class ResetRadioGroupBehaviorConfig extends ActivateOnMessageBehaviorConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ResetRadioGroupBehaviorConfig, ResetRadioGroupBehavior, "resetRadioGroup" ) );
}