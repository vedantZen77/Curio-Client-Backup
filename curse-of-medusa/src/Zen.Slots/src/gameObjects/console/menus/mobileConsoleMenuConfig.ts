/// <reference path="baseConsoleMenuConfig.ts" />

module Zen.Console {

    /**
     * Represents the configuration for an instance of the BaseMobileConsole game object class.
     */
    export class MobileConsoleMenuConfig extends BaseConsoleMenuConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( MobileConsoleMenuConfig, MobileConsoleMenu, "mobileConsoleMenu" ) );
}