/// <reference path="baseAssetLoader.ts" />
/// <reference path="../assetTypes.ts" />
/// <reference path="../assetManager.ts" />

module Zen {

    /**
     * Asset "loader" for placeholder assets. Does nothing as placeholder assets only really exist virtually
     * for the sake of dependencies
     */
    export class PlaceholderAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.PLACEHOLDER;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "PlaceholderAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            AssetManager.setAssetAsLoaded( asset );
            return true;
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PlaceholderAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.JSONAssetLoader(), ".ph" );
