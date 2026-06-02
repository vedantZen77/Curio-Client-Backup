module Zen {

    /**
     * Asset loader for PIXI-style bitmapped fonts (.xml)
     */
    export class PixiBitmapFontAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.BITMAP_FONT;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "BitmapFontAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let loader = new PIXI.loaders.Loader();

            // If the font image has already been loaded (for example, as part of a collection) add it
            // as a resource so that PIXI doesn't attempt to load it again. This assumes that fonts are PNGs.
            const imagePath = actualUrl.replace( ".xml", ".png" );
            const imageName = AssetManager.getIdFromPath( imagePath );
            const texture = PIXI.utils.TextureCache[imageName];
            if ( texture !== undefined ) {
                loader.resources[imagePath] = new PIXI.loaders.Resource( imagePath, imagePath );
                loader.resources[imagePath].texture = texture;
            }

            loader
                .add( actualUrl, undefined, { xhrType: "fnt", loadType: PIXI.loaders.Resource.XHR_RESPONSE_TYPE.DOCUMENT } )
                .load( ( cbLoader, resources ) => {
                    asset.assetData = resources[actualUrl];
                    AssetManager.setAssetAsLoaded( asset );
                } );

            return true;
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PixiBitmapFontAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiBitmapFontAssetLoader(), ".font.xml" );
