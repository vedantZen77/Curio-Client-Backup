module Zen.Slots {

    /**
     * Represents the configuration for an instance of the GameSettingsBehavior class.
     */
    export class GameSettingsBehaviorConfig extends BaseBehaviorConfig {

        /**
         * A list of IGameSettings objects which describe a setting.
         */
        public settings: Dictionary<IGameSetting>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.settings ) ) {
                this.settings = jsonConfiguration.settings;

                for ( const setting of Object.keys( this.settings ) ) {
                    if ( !Utilities.exists( this.settings[setting].dataKey ) ) {
                        throw new Error( "Missing field for setting `" + setting + "`: dataKey" );
                    }
                    if ( !Utilities.exists( this.settings[setting].enabledMessage ) ) {
                        throw new Error( "Missing field for setting `" + setting + "`: enabledMessage" );
                    }
                    if ( !Utilities.exists( this.settings[setting].disabledMessage ) ) {
                        throw new Error( "Missing field for setting `" + setting + "`: disabledMessage" );
                    }
                }
            } else {
                throw new Error( "GameSettingsBehaviorConfig must supply the `settings` property." );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( GameSettingsBehaviorConfig, GameSettingsBehavior, "gameSettings" ) );
}