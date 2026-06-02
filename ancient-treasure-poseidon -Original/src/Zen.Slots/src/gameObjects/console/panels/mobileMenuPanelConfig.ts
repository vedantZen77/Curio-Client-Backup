module Zen.Console {

    /**
     * Represents the configuration for an instance of the MobileMenuPanel game object class.
     */
    export class MobileMenuPanelConfig extends UIPanelConfig {

        /**
         * Name of the scrollable content panel.
         */
        public scrollableContentName: string;

        /**
         * Name of the child for the left shadow.
         */
        public shadowLeftName: string;

        /**
         * Name of the child for the right shadow.
         */
        public shadowRightName: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.scrollableContentName ) ) {
                this.scrollableContentName = jsonConfiguration.scrollableContentName;
            }

            if ( Utilities.exists( jsonConfiguration.shadowLeftName ) ) {
                this.shadowLeftName = jsonConfiguration.shadowLeftName;
            }

            if ( Utilities.exists( jsonConfiguration.shadowRightName ) ) {
                this.shadowRightName = jsonConfiguration.shadowRightName;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( MobileMenuPanelConfig, MobileMenuPanel, "mobileMenuPanel" ) );
}