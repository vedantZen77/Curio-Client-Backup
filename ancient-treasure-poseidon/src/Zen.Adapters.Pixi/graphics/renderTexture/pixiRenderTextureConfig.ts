module Zen {

    /**
     * Class that represents the RenderTexture internal data within a configuration.
     */
    export class PixiRenderTextureConfig {

        /**
         * The unique name of the RenderTexture. The name must be unique for proper operation.
         */
        public name: string;

        /**
         * The size of the RenderTexture in pixels.
         */
        public size: Vector2;

        /**
         * The name of a pixiRenderer this rendertexture will use while rendering.
         * Optional. Intended to be used by code created RenderTextures. This parameter will be
         * overwritten by the name of the pixiRenderer it's config option appear within in a 
         * configuration file.
         */
        public rendererName: string;

        /**
         * Populates the configuration object from a JSON source of the PixiRenderTextureConfig data-shape.
         * @param jsonConfiguration {any}
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( !jsonConfiguration.name || typeof jsonConfiguration.name !== "string" ) {
                throw new Error( "PixiRenderTextureConfig: You must supply a valid string to the 'name' parameter of the configuration." );
            }

            let key: string = jsonConfiguration.name;

            if ( PixiTexture.namedTextures[key] ) {
                throw new Error( "PixiRenderTextureConfig: You must supply a UNIQUE name for the RenderTexture. '" + key +
                    "' already exists as a named RenderTexture." );
            }

            if ( !jsonConfiguration.size ) {
                throw new Error( "PixiRenderTextureConfig: You must supply a Vector2 named size as a pixel units parameter for a rendered texture." );
            }

            this.name = jsonConfiguration.name;

            this.size = new Vector2( ( jsonConfiguration.size as Vector2 ).x, ( jsonConfiguration.size as Vector2 ).y );

            if ( this.size.x < 1 || this.size.y < 1 ) {
                throw new Error( "PixiRenderTextureConfig: The size parameter supplied must be greater than 0 in both width and height (x and y)" );
            }
        }
    }
}