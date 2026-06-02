module Zen {

    /**
     * Represents the configuration for an instance of the HideTextOnZeroBehavior class.
     */
    export class HideTextOnZeroBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The mappings of message codes that will cause the `HideTextOnZeroBehavior` to trigger.
         */
        public messages: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.messages ) ) {
                for ( let messageCode of jsonConfiguration.messages ) {
                    this.messages.push( messageCode );
                }
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( HideTextOnZeroBehaviorConfig, HideTextOnZeroBehavior, "hideTextOnZero" ) );
}