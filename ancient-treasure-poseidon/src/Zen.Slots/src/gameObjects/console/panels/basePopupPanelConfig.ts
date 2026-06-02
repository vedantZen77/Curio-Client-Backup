module Zen.Console {

    /**
     * Represents the configuration for an instance of the BaseDesktopPanel game object class.
     */
    export class BasePopupPanelConfig extends UIPanelConfig {

        /**
         * Name of the scrollable content panel.
         */
        public scrollableContentName: string;

        /**
         * Name of the top shadow.
         */
        public shadowTopName: string;

        /**
         * Name of the bottom shadow.
         */
        public shadowBottomName: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.scrollableContentName ) ) {
                this.scrollableContentName = jsonConfiguration.scrollableContentName;
            }

            if ( Utilities.exists( jsonConfiguration.shadowTopName ) ) {
                this.shadowTopName = jsonConfiguration.shadowTopName;
            }

            if ( Utilities.exists( jsonConfiguration.shadowBottomName ) ) {
                this.shadowBottomName = jsonConfiguration.shadowBottomName;
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( BasePopupPanelConfig, BasePopupPanel, "basePopupPanel" ) );
}