module Zen.Console {

    /**
     * Represents the configuration for an instance of the SettingsToggleButtonBehavior class.
     */
    export class SettingsToggleButtonBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Key in DataManager associated with this toggle button.
         */
        public dataKey: string;

        /**
         * Message that should be listened for should the owning toggle button be selected.
         */
        public selectedMessage: string;

        /**
         * Message that should be listened for should the owning toggle button be selected.
         */
        public deselectedMessage: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.dataKey = jsonConfiguration.dataKey;
            this.selectedMessage = jsonConfiguration.selectedMessage;
            this.deselectedMessage = jsonConfiguration.deselectedMessage;
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( SettingsToggleButtonBehaviorConfig, SettingsToggleButtonBehavior, "settingsToggleButton" ) );
}