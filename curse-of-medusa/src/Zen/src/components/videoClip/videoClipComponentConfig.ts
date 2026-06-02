module Zen {

    /**
     * Represents configuration for a video clip component.
     */
    export class VideoClipComponentConfig extends BaseFilterComponentConfig {

        /**
         * The name of the asset for this video component.
         */
        public assetName: string;

        /**
         * Indicates whether this component should begin playing automatically. Optional. Default: false
         */
        public autoPlay: boolean = false;

        /**
         * Populates the component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.assetName !== undefined ) {
                this.assetName = jsonConfiguration.assetName;
            }

            if ( jsonConfiguration.autoPlay !== undefined ) {
                this.autoPlay = jsonConfiguration.autoPlay as boolean;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( VideoClipComponentConfig, VideoClipComponent, "videoClip" ) );
}