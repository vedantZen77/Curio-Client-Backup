module Zen.Console {

    /**
     * Represents the configuration for an instance of the UpdateBetSizeBehavior class.
     */
    export class UpdateBetSizeBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * The message that will be sent to update the bet. Default: "UPDATE_BET_SIZE"
         */
        public outputMessage: string = "UPDATE_BET_SIZE";

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.outputMessage ) ) {
                this.outputMessage = jsonConfiguration.outputMessage;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( UpdateBetSizeBehaviorConfig, UpdateBetSizeBehavior, "updateBetSize" ) );
}