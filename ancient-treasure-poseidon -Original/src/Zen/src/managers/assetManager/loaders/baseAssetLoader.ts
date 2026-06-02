module Zen {

    /**
     * Base class for all asset loaders
     */
    export abstract class BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public abstract readonly assetType: AssetType;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public abstract readonly loaderId: string;

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public abstract request( asset: Asset, actualUrl: string ): boolean;
    }
}