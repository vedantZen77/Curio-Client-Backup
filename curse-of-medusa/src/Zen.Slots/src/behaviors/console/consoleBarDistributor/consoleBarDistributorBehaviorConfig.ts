module Zen.Console {

    /**
     * Represents the configuration for an instance of the ConsoleBarDistributorBehavior class.
     */
    export class ConsoleBarDistributorBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        /**
         * Left container name.
         */
        public leftContainerName: string = "Console_Left";

        /**
         * Center container name.
         */
        public centerContainerName: string = "Console_Center";

        /**
         * Right container name.
         */
        public rightContainerName: string = "Console_Right";

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.leftContainerName ) ) {
                this.leftContainerName = jsonConfiguration.leftContainerName;
            }

            if ( Utilities.exists( jsonConfiguration.centerContainerName ) ) {
                this.centerContainerName = jsonConfiguration.centerContainerName;
            }

            if ( Utilities.exists( jsonConfiguration.rightContainerName ) ) {
                this.rightContainerName = jsonConfiguration.rightContainerName;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( ConsoleBarDistributorBehaviorConfig, ConsoleBarDistributorBehavior, "consoleBarDistributor" ) );
}