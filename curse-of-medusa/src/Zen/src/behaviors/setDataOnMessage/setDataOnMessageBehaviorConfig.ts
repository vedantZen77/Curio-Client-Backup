module Zen {

    /**
     * Represents the configuration for an instance of the SetDataOnMessageBehavior class.
     */
    export class SetDataOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /**
         * List of configured IDataOnMessage nodes.
         */
        public dataOnMessages: IDataOnMessage[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.dataOnMessages = jsonConfiguration.dataOnMessages;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( SetDataOnMessageBehaviorConfig, SetDataOnMessageBehavior, "setDataOnMessage" ) );
}