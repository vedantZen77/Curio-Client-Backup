module Zen.Console {

    /**
     * Represents the configuration for an instance of the DesktopConsole game object class.
     */
    export class DesktopConsoleConfig extends UIPanelConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // TODO Populate with fields that will be present in the configuration.
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( DesktopConsoleConfig, DesktopConsole, "desktopConsole" ) );
}