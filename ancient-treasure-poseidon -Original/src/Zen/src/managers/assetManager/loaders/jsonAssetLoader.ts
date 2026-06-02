/// <reference path="baseAssetLoader.ts" />
/// <reference path="../assetTypes.ts" />
/// <reference path="../assetManager.ts" />

module Zen {

    /**
     * Asset loader for JSON files (.json)
     */
    export class JSONAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.JSON;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "JSONAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let queue = new createjs.LoadQueue();
            queue.on( "fileload", this.onLoadComplete, this );
            queue.loadFile( { id: asset.assetId, asset, src: actualUrl, type: createjs.Types.JSON } );
            queue.load();

            return true;
        }

        private onLoadComplete( data: any ): void {
            let asset: Asset = data.item.asset;

            asset.assetData = data.result;

            if ( data.result instanceof SyntaxError ) {
                zenDiagnostics.error( "AssetManager::onAssetCollectionComplete : Error parsing JSON file '" + asset.assetId + "'\n" + String( data.result ) );
                return;
            }

            Zen.ObjectUtilities.replaceComplexStrings( asset.assetData );
            AssetManager.setAssetAsLoaded( asset );
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.JSONAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.JSONAssetLoader(), ".json" );
