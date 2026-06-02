module Zen {

    /**
     * The configuration object for the RenderToTexture class
     */
    export class PixiRenderToTextureBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * The name of the RenderTexture to be used as a key to the named ITexture 
         * configured in the renderer configuration.
         */
        public textureName: string;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.textureName === undefined ) {
                throw new Error( "PixiRenderToTextureBehaviorConfig requires field named 'textureName' to be defined." );
            }
            this.textureName = jsonConfiguration.textureName;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( PixiRenderToTextureBehaviorConfig, PixiRenderToTextureBehavior, "renderToTexture" ) );
}