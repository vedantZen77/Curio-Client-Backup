module Zen {

    /**
     * Represents the configuration for an instance of the UpdateUILabelTextBehavior class.
     */
    export class SetUILabelTextBehaviorConfig extends ActivateOnMessageBehaviorConfig {

        /**
         * An array of message codes which should cause the UI label to skip to the end of all active interpolations.
         */
        public interpolateSkipMessages: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.interpolateSkipMessages = jsonConfiguration.interpolateSkipMessages;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SetUILabelTextBehaviorConfig, SetUILabelTextBehavior, "setUILabelText" ) );
}