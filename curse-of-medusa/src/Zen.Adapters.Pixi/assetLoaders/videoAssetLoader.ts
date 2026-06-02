module Zen {

    /**
     * Asset loader for video clips (.mp4, .mov, etc...)
     */
    export class PixiVideoAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.VIDEO;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "VideoAssetLoader";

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
                    AssetManager.setAssetAsLoaded( asset );
                } );

            return true;
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PixiVideoAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiVideoAssetLoader(), ".mp4" );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiVideoAssetLoader(), ".flv" );
