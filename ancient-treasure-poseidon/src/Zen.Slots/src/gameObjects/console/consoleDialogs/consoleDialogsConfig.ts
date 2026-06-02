module Zen.Console {

    /**
     * Represents the configuration for an instance of the DesktopConsoleDialogs game object class.
     */
    export class ConsoleDialogsConfig extends UIPanelConfig {

        /**
         * The message code mapped to the name of the dialog game object to be shown when said code is sent.
         */
        public dialogs: Dictionary<string>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.dialogs = jsonConfiguration.dialogs;
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( ConsoleDialogsConfig, ConsoleDialogs, "consoleDialogs" ) );
}