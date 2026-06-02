module Zen {

    /**
     * Asset loader for raw textures (.jpg, .png, .gif)
     */
    export class PixiTextureAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.TEXTURE;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "TextureAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let loader = new PIXI.loaders.Loader();

            loader
                .add( actualUrl )
                .load( ( cbLoader, resources ) => {
                    asset.assetData = PixiTexture.fromImage( actualUrl );
                    asset.destroy = this.destroyAsset.bind( this );
                    AssetManager.setAssetAsLoaded( asset );

                    AssetManager.addTextureName( asset.assetId );
                } );

            return true;
        }

        private destroyAsset( asset: Asset ): void {
            let texture: PixiTexture = ( asset.assetData as PixiTexture );
            if ( Utilities.exists( texture ) ) {
                texture.destroy();
            }
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PixiTextureAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiTextureAssetLoader(), ".png" );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiTextureAssetLoader(), ".jpg" );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiTextureAssetLoader(), ".gif" );
