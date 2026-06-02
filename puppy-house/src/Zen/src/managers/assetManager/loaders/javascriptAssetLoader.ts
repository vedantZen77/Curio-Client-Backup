/// <reference path="baseAssetLoader.ts" />
/// <reference path="../assetTypes.ts" />
/// <reference path="../assetManager.ts" />

module Zen {

    /**
     * Asset loader for Javascript content (.js)
     */
    export class JavascriptAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.JAVASCRIPT;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "JavascriptAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let queue = new createjs.LoadQueue();
            queue.on( "fileload", this.onLoadComplete, this );
            queue.loadFile( { id: asset.assetId, asset, src: actualUrl, type: createjs.Types.JAVASCRIPT } );
            queue.load();

            return true;
        }

        private onLoadComplete( data: any ): void {
            let asset: Asset = data.item.asset;

            asset.assetData = data.result;
            AssetManager.setAssetAsLoaded( asset );
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.JavascriptAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.JavascriptAssetLoader(), ".js" );
