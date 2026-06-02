module Zen.Console {

    /**
     * Represents the configuration for an instance of the DesktopConsolePanelGrid game object class.
     */
    export class DesktopConsolePanelGridConfig extends UIScrollablePanelConfig {

        /**
         * Configuration of the label that should be used within the dynamic button.
         */
        public labelConfig: any;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.labelConfig = jsonConfiguration.labelConfig;
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DesktopConsolePanelGridConfig, DesktopConsolePanelGridBet, "panelGridBet" ) );
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DesktopConsolePanelGridConfig, DesktopConsolePanelGridAutoplay, "panelGridAutoplay" ) );
}