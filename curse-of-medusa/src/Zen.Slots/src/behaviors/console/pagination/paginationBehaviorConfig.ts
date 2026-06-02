module Zen.Console {

    /**
     * Represents the configuration for an instance of the PaginationBehavior class.
     */
    export class PaginationBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Name of the scroll panel which to listen to.
         */
        public scrollPanelName: string;

        /**
         * Alpha for active pagination dots.
         */
        public activeAlpha: number = 1;

        /**
         * Alpha for inactive pagination dots.
         */
        public inactiveAlpha: number = 0.25;

        /**
         * Array of pagination dot names.
         */
        public paginationDotNames: string[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.scrollPanelName ) ) {
                this.scrollPanelName = jsonConfiguration.scrollPanelName;
            }

            if ( Utilities.exists( jsonConfiguration.activeAlpha ) ) {
                this.activeAlpha = jsonConfiguration.activeAlpha;
            }

            if ( Utilities.exists( jsonConfiguration.inactiveAlpha ) ) {
                this.inactiveAlpha = jsonConfiguration.inactiveAlpha;
            }

            if ( Utilities.exists( jsonConfiguration.paginationDotNames ) ) {
                this.paginationDotNames = jsonConfiguration.paginationDotNames;
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( PaginationBehaviorConfig, PaginationBehavior, "pagination" ) );
}