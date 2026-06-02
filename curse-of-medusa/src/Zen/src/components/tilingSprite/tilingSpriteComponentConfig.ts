module Zen {

    /**
     * Represents the configuration of a tiling sprite.
     */
    export class TilingSpriteComponentConfig extends BaseComponentConfig {

        /**
         * The name of the asset to be loaded. Required.
         */
        public assetName: string;

        /**
         * The load mode of the asset. Defaults to "SpriteAssetLoadMode.ASSET" if undefined.
         */
        public assetLoadMode: SpriteAssetLoadMode;

        /**
         * The tile start position. Optional. Default: [0,0]
         */
        public tilePosition: Zen.Vector2;

        /**
         * The tile scale. Optional. Default: [1,1]
         */
        public tileScale: Zen.Vector2;

        /**
         * The tile width. Required.
         */
        public tileWidth: number;

        /**
         * The tile width. Required.
         */
        public tileHeight: number;

        /**
         * Creates configuration from the values provided.
         * @param name The name of the component.
         * @param assetName The name of the asset.
         * @param assetLoadMode The load mode of the asset.
         * @param tileWidth The width of each tile.
         * @param tileHeight The height of each tile.
         */
        public static fromFields( name: string, assetName: string, assetLoadMode: string, tileWidth: number, tileHeight: number ): TilingSpriteComponentConfig {
            let config = new TilingSpriteComponentConfig();
            config.assetName = assetName;
            config.name = name;
            config.assetLoadMode = SpriteUtils.stringToLoadMode( assetLoadMode );
            config.tileWidth = tileWidth;
            config.tileHeight = tileHeight;
            return config;
        }

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.assetName === undefined ) {
                throw new Error( "TilingSpriteConfig requires assetName to be present." );
            } else {
                this.assetName = jsonConfiguration.assetName as string;
            }

            if ( jsonConfiguration.assetLoadMode === undefined ) {

                // Default to ASSET if not provided.
                this.assetLoadMode = SpriteAssetLoadMode.ASSET;
            } else {
                this.assetLoadMode = SpriteUtils.stringToLoadMode( jsonConfiguration.assetLoadMode );
            }

            this.tilePosition = new Zen.Vector2( 0, 0 );
            if ( jsonConfiguration.tilePosition !== undefined ) {
                if ( jsonConfiguration.tilePosition.x !== undefined ) {
                    this.tilePosition.x = jsonConfiguration.tilePosition.x as number;
                }
                if ( jsonConfiguration.tilePosition.y !== undefined ) {
                    this.tilePosition.y = jsonConfiguration.tilePosition.y as number;
                }
            }

            this.tileScale = new Zen.Vector2( 1, 1 );
            if ( jsonConfiguration.tileScale !== undefined ) {
                if ( jsonConfiguration.tileScale.x !== undefined ) {
                    this.tileScale.x = jsonConfiguration.tileScale.x as number;
                }
                if ( jsonConfiguration.tileScale.y !== undefined ) {
                    this.tileScale.y = jsonConfiguration.tileScale.y as number;
                }
            }

            if ( jsonConfiguration.tileWidth === undefined ) {
                throw new Error( "TilingSpriteConfig requires tileWidth to be present." );
            } else {
                this.tileWidth = jsonConfiguration.tileWidth as number;
            }

            if ( jsonConfiguration.tileHeight === undefined ) {
                throw new Error( "TilingSpriteConfig requires tileHeight to be present." );
            } else {
                this.tileHeight = jsonConfiguration.tileHeight as number;
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( TilingSpriteComponentConfig, TilingSpriteComponent, "tilingSprite" ) );
}