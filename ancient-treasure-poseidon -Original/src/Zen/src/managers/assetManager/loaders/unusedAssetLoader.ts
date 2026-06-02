/// <reference path="baseAssetLoader.ts" />
/// <reference path="../assetTypes.ts" />
/// <reference path="../assetManager.ts" />

module Zen {

    /**
     * Asset loader for loader that doesn't actually use the asset.
     * Intended for assets, such as paytable images, that aren't intended
     * to be used as actual in game assets.
     */
    export class UnusedAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.UNUSED;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "UnusedAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let queue = new createjs.LoadQueue();
            queue.on( "fileload", this.onLoadComplete, this );
            queue.loadFile( { id: asset.assetId, asset, src: actualUrl, type: createjs.Types.BINARY } );
            queue.load();

            return true;
        }

        private onLoadComplete( data: any ): void {
            let asset: Asset = data.item.asset;
            AssetManager.setAssetAsLoaded( asset );
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.UnusedAssetLoader() );
