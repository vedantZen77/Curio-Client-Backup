/// <reference path="./winHistoryDisplay.ts" />

namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Represents the configuration for an instance of the WinHistoryDisplayConfig game object class.
     */
    export class WinHistoryDisplayConfig extends Zen.GameObjectConfig {

        private _requiredFields: string[] = ["textComponentName", "introTweenConfig", "outroTweenConfig"];
        private _optionalFields: string[] = ["allowTextRepetition", "autoplay", "displayDuration"];

        /**
         * Configurations for the available text strings to display.
         */
        public textConfigs: WinHistoryTextConfig[] = [];

        /**
         * The name of the text component to clone for use in this display.
         */
        public textComponentName: string;

        /**
         * The duration for each string to display before transitioning.
         * If this isn't set, messages will not cycle on their own.
         */
        public displayDuration: number;

        /**
         * Whether to allow the same text string to repeat multiple times in a row.
         * NOTE: Every time it repeats, it will transition out, then back in with the updated data manager value.
         * DEFAULT: false
         */
        public allowTextRepetition: boolean = false;

        /** 
         * The tween configuration for the intro for each text transition. 
         */
        public introTweenConfig: ITweenConfig;

        /** 
         * The tween configuration for the outro for each text transition.
         */
        public outroTweenConfig: ITweenConfig;

        /** 
         * Messages used to control this object.
         */
        public messages: WinHistoryMessageConfig;

        /**
         * Whether to autoplay this display on preupdate.
         * If false, the doStartDisplay message will need to be called.
         * DEFAULT: false
         */
        public autoplay: boolean = false;

        /**
         * Populates this object's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            if ( !Utilities.existsAny( jsonConfiguration.textConfigs ) ) {
                throw new MissingConfigFieldError( this, this.name, "textConfigs" );
            }

            for ( const textConfig of jsonConfiguration.textConfigs ) {
                this.textConfigs.push( new WinHistoryTextConfig( textConfig ) );
            }

            if ( jsonConfiguration.messages !== undefined ) {
                this.messages = new WinHistoryMessageConfig( jsonConfiguration.messages );
            }
        }
    }

    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( WinHistoryDisplayConfig, WinHistoryDisplay, "winHistoryDisplay" ) );
}