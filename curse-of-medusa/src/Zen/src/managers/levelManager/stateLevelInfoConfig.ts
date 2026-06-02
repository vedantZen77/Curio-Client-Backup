module Zen {

    /**
     * Represents the configuration for a set of start levels for a given state.
     * This includes both the names of the levels as well as the asset sets required by all in that state.
     */
    export class StateLevelInfoConfig {

        /**
         * The modes ("desktop" or "mobile") for which this configuration is valid.
         */
        public modes: string[] = [];

        /**
         * The information for the levels to be loaded.
         */
        public levels: string[] = [];

        /**
         * The assets sets required by the levels.
         */
        public assetSets: string[] = [];

        /**
         * Gets the state info configuration for the given state.
         * @param gameState The game's current state.
         */
        public static getStateInfoConfig( gameState: string ): StateLevelInfoConfig {

            let clientMode: string = DataManager.getValue( DeviceClientInfo.CLIENT_MODE );
            if ( clientMode === undefined ) {
                // This is a failsafe... By now, this should already be set by the casino client. - DF
                if ( DeviceCapabilities.deviceType === DeviceType.DESKTOP ) {
                    clientMode = DeviceClientType.DESKTOP;
                } else {
                    clientMode = DeviceClientType.MOBILE;
                }
                DataManager.setValue( DeviceClientInfo.CLIENT_MODE, clientMode );
            }

            // Get the config for the proper mode.
            let matches = Engine.game.gameConfig.stateLevelInfo[gameState]?.filter( ( x ) => x.modes.indexOf( clientMode ) !== -1 );
            if ( matches === undefined ) {
                throw new Error( `Unable to find stateLevelInfo in gameConfig for '${gameState}'.` );
            } else if ( matches.length <= 0 ) {
                throw new Error( `Unable to load any levels for state '${gameState}', mode '${clientMode}'.` );
            } else if ( matches.length > 1 ) {
                throw new Error( `Unable to determine levels for state '${gameState}', mode '${clientMode}'. Invalid configuration,` +
                    ` too many mode matches.` );
            }

            // NOTE: just taking the first. Technically, there should only ever be 1, otherwise it would be caught above.
            return matches[0];
        }

        /**
         * Destroys all references to a given level name with extreme prejudice
         * @param levelName The level to destroy
         */
        public static destroyLevel( levelName: string ): void {
            for ( let gameState of Object.keys( Engine.game.gameConfig.stateLevelInfo ) ) {
                let stateCollection = Engine.game.gameConfig.stateLevelInfo[gameState];
                for ( let state of stateCollection ) {
                    let levelIndex = state.levels.indexOf( levelName );
                    if ( levelIndex >= 0 ) {
                        state.levels.splice( levelIndex, 1 );
                    }
                }
            }
        }

        /**
         * Populates the objects in this configuration from the provided JSON.
         * @param jsonConfiguration The JSON object to populate this configuration from.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( jsonConfiguration.levels === undefined ) {
                throw new Error( "StateLevelInfoConfig requires 'levels' property to be present." );
            } else {
                this.levels = jsonConfiguration.levels;
            }

            if ( jsonConfiguration.assetSets !== undefined ) {
                this.assetSets = jsonConfiguration.assetSets as string[];
            }

            if ( jsonConfiguration.modes !== undefined ) {
                this.modes = jsonConfiguration.modes as string[];
            }
        }
    }
}