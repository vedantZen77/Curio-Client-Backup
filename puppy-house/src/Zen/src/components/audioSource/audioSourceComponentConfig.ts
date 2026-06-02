/// <reference path="../baseComponentConfig.ts" />
/// <reference path="../componentFactory.ts" />
/// <reference path="../../managers/componentManager.ts" />

module Zen {

    /**
     * Represents the configuration for an audio source component.
     */
    export class AudioSourceComponentConfig extends BaseComponentConfig {

        /**
         * Indicates the max number of sounds an audio source can play at once.
         */
        public maxConcurrentSounds: number;

        /**
         * A mapping of a message codes to a list of the sound actions that should play in response to
         * the source receiving a message with that code. All actions in the array are executed.
         */
        public messageActions: Dictionary<string[]>;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.maxConcurrentSounds !== undefined ) {
                this.maxConcurrentSounds = jsonConfiguration.maxConcurrentSounds as number;
            }

            if ( jsonConfiguration.messageActions !== undefined ) {
                this.messageActions = {};
                const actionMap: Dictionary<string> = jsonConfiguration.messageActions;
                for ( const code in actionMap ) {
                    if ( actionMap.hasOwnProperty( code ) ) {
                        const actions = actionMap[code];
                        if ( Array.isArray( actions ) ) {
                            this.messageActions[code] = actions;
                        } else {
                            this.messageActions[code] = [actions];
                        }
                    }
                }
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( AudioSourceComponentConfig, AudioSourceComponent, "audioSource" ) );
}