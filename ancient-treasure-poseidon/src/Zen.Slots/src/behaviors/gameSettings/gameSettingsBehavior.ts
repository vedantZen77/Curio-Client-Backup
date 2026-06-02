module Zen.Slots {

    /**
     * Behavior that is responsible for listening for setting-changing messages and updating the data model.
     */
    export class GameSettingsBehavior extends BaseBehavior {

        private _settings: Dictionary<IGameSetting>;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: GameSettingsBehaviorConfig ) {
            super( config );
            this._settings = config.settings;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._settings = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Handle each defined setting
            for ( const setting of Object.keys( this._settings ) ) {
                this.subscribe( this._settings[setting].enabledMessage, this.onSettingEnabled.bind( this ) );
                this.subscribe( this._settings[setting].disabledMessage, this.onSettingDisabled.bind( this ) );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new GameSettingsBehavior( this._config as GameSettingsBehaviorConfig );
        }

        /**
         * Handles a configured setting-enabled message.
         * @param msg
         */
        private onSettingEnabled( msg: IMessage ): boolean {
            let setting: IGameSetting;

            // Search for setting with matching enabled message code and enable the associated dataKey if found.
            for ( const settingName of Object.keys( this._settings ) ) {
                setting = this._settings[settingName];
                if ( setting.enabledMessage === msg.code ) {
                    DataManager.setValue( setting.dataKey, true );
                    zenDiagnostics.log( "GameSetting updated: " + settingName + " -> " + setting.dataKey + " = " + DataManager.getValue( setting.dataKey ) );
                    return true;
                }
            }

            return false;
        }

        /**
         * Handles a configured setting-disabled message.
         * @param msg
         */
        private onSettingDisabled( msg: IMessage ): boolean {
            let setting: IGameSetting;

            // Search for setting with matching disabled message code and disable the associated dataKey if found.
            for ( const settingName of Object.keys( this._settings ) ) {
                setting = this._settings[settingName];
                if ( setting.disabledMessage === msg.code ) {
                    DataManager.setValue( setting.dataKey, false );
                    zenDiagnostics.log( "GameSetting updated: " + settingName + " -> " + setting.dataKey + " = " + DataManager.getValue( setting.dataKey ) );
                    return true;
                }
            }

            return false;
        }
    }
}