/// <reference path="../../managers/componentManager.ts" />

module Zen {

    /**
     * Represents the configuration for an animated sprite (formerly movie clip) component.
     */
    export class AnimatedSpriteComponentConfig extends BaseComponentConfig {

        /**
         * The name of the asset to be loaded. Either this or "framePrefix" is required.
         */
        public assetName: string;

        /**
         * The name of the asset to be loaded.
         */
        public frameIds: string[];

        /**
         * The prefix of the asset frame IDs for the movie clip. 
         * Either this or "assetName" is required. If not provided, this is inferred from the asset name.
         */
        public framePrefix: string;

        /**
         * Indicates if this animation should begin playing automatically. Optional. Default: true
         */
        public autoPlay: boolean = true;

        /**
         * Indicates if this animation should loop. Optional. Default: true
         */
        public loop: boolean = true;

        /**
         * The speed of this animation. Default: ( this.frameIds ? ( g_gameConfig.frameRate / this.frameIds.length ) : 0.2 )
         */
        public animationSpeed: number;

        /**
         * The animation's frames per second rate. Optional. Default calculated internally if undefined.
         */
        public animationFps: number;

        /**
         * The frame to begin the animation on.
         */
        public startFrame: number = 0;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.assetName !== undefined ) {
                this.assetName = jsonConfiguration.assetName as string;
            }

            if ( jsonConfiguration.frameIds !== undefined ) {
                this.frameIds = jsonConfiguration.frameIds as string[];
            }

            if ( jsonConfiguration.framePrefix !== undefined ) {
                this.framePrefix = jsonConfiguration.framePrefix as string;
            }

            if ( jsonConfiguration.autoPlay !== undefined ) {
                this.autoPlay = jsonConfiguration.autoPlay;
            }

            if ( jsonConfiguration.loop !== undefined ) {
                this.loop = jsonConfiguration.loop;
            }

            if ( jsonConfiguration.animationSpeed !== undefined ) {
                this.animationSpeed = jsonConfiguration.animationSpeed as number;
            }

            if ( jsonConfiguration.startFrame !== undefined ) {
                this.startFrame = jsonConfiguration.startFrame;
            }

            if ( jsonConfiguration.animationFps !== undefined ) {
                this.animationFps = jsonConfiguration.animationFps;
            }

            if ( this.assetName === undefined && this.framePrefix === undefined ) {
                throw new Error( "AnimatedSpriteComponentConfig requires either assetName or framePrefix to be defined." );
            }
        }

        /**
         * Creates a new configuration from the provided values.
         * @param componentName The name of the component.
         * @param assetName The name of the asset.
         * @param frameIds The collection of frame identifiers.
         * @returns A movie clip configuration.
         */
        public static fromValues( componentName: string, assetName: string, frameIds: string[] ): AnimatedSpriteComponentConfig {
            let config = new AnimatedSpriteComponentConfig();
            config.name = componentName;
            config.assetName = assetName;
            config.frameIds = frameIds;
            return config;
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( AnimatedSpriteComponentConfig, AnimatedSpriteComponent, "animatedSprite" ) );
}