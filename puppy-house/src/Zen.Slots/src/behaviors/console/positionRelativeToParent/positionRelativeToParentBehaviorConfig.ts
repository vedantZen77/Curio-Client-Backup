module Zen.Console {

    /**
     * Represents the configuration for an instance of the PositionRelativeToParentBehavior class.
     */
    export class PositionRelativeToParentBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Normalized postion, relative to parent's position and size
         */
        public normalizedPosition: Vector2;
        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.normalizedPosition ) ) {
                this.normalizedPosition = jsonConfiguration.normalizedPosition;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( PositionRelativeToParentBehaviorConfig, PositionRelativeToParentBehavior, "positionRelativeToParent" ) );
}