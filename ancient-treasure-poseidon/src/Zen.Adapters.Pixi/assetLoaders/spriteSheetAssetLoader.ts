module Zen {

    /**
     * Asset loader for a sprite sheet (.json)
     */
    export class PixiSpriteSheetAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.SPRITE_SHEET;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "SpriteSheetAssetLoader";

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
                    asset.assetData = resources[actualUrl].data;
                    this.extractTextures( asset );
                    AssetManager.setAssetAsLoaded( asset );
                } );

            return true;
        }

        private extractTextures( asset: Asset ): void {
            if ( asset && asset.assetData && asset.assetData.frames ) {
                for ( let frameId of Object.keys( asset.assetData.frames ) ) {
                    let textureAsset = new Asset( undefined, frameId, AssetType.TEXTURE );
                    textureAsset.assetData = PixiTexture.fromFrame( frameId );
                    textureAsset.destroy = this.destroyAsset.bind( this );
                    AssetManager.addAsset( textureAsset );

                    AssetManager.setAssetAsLoaded( textureAsset );

                    AssetManager.addTextureName( frameId );
                }
            }
        }

        private destroyAsset( asset: Asset ): void {
            let texture: PixiTexture = ( asset.assetData as PixiTexture );
            if ( Utilities.exists( texture ) ) {
                texture.destroy();
            }
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PixiSpriteSheetAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiSpriteSheetAssetLoader(), ".sprite.json" );
