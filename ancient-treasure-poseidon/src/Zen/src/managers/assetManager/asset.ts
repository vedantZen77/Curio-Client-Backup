/// <reference path="assetState.ts" />

module Zen {

    /**
     * A class that serves as a container for an asset in Zen
     */
    export class Asset {

        /**
         * (Optional) Collection of arguments needed for asset creation and initialization
         */
        public args: any;

        /**
         * The raw asset data, the type of which is dependent on the type of asset
         */
        public assetData: any;

        /**
         * The unique ID (short name) of the asset
         */
        public assetId: string;

        /**
         * The type of asset
         */
        public assetType: AssetType;

        /**
         * The list of dependencies (either assets or asset sets) that must be loaded before this asset is even attempted to be loaded
         */
        public dependencies: string[];

        /**
         * (Optional) Number of frames required to elapse between when the asset is loaded to when it is marked loaded in the
         * AssetManager.  Introduced to help solve asset texture loading issues seen on mobile devices
         */
        public framesBeforeMarkedLoaded: number = 0;

        /* DEBUG_START */

        /**
         * (Optional and Debug Only) If configured, after the asset is actually done loading, the AssetManager will wait
         * this delay before the asset is registered and flagged as loaded.  Can be used to locally test how
         * features behave before their required assets are loaded.
         * Only one of `debugDelaySeconds` `debugDelayMessageCode` or `debugDelayProcessingMessageCode` may be used at a time
         */
        public debugDelaySeconds: number;

        /**
         * (Optional and Debug Only) If configured, after the asset is actually done loading, the AssetManager will wait
         * for this message to be received before the asset is registered and flagged as loaded.  If the message is sent before
         * the asset is actually loaded, it will have no effect.  Can be used to locally test how features behave before
         * their required assets are loaded.
         * Only one of `debugDelaySeconds` `debugDelayMessageCode` or `debugDelayProcessingMessageCode` may be used at a time
         */
        public debugDelayMessageCode: string;

        /**
         * (Optional and Debug Only) If configured, this will delay processing of an assetCollection until after the
         * specified messageCode is sent.  This differs from the "debugDelayMessageCode" because the other one still allows
         * the collection to be processed, and individual assets can get marked done while the assetSet remains unloaded.
         * In this one, the entire collection is not processed until the code is received, so the potential pit fall where individual
         * assets are marked loaded, but the assetSet is not marked done does not exist with this flag.  Therefore it's recommended to
         * prefer this one but the old one remains for backwards compatibility.
         * Also note that this only works on AssetCollections.
         * Only one of `debugDelaySeconds` `debugDelayMessageCode` or `debugDelayProcessingMessageCode` may be used at a time
         */
        public debugDelayProcessingMessageCode: string;

        /* DEBUG_END */

        /**
         * This method is set by the asset loader for the given asset, used to properly destroy anything that it might have created
         */
        public destroy: ( asset: Asset ) => void;

        /**
         * The asset's current state
         */
        public state: AssetState;

        /**
         * The actual, physical URL of the asset
         */
        public url: string;

        /**
         * Creates a new asset
         * @param url The full URL of the asset's physical location on the server
         * @param assetId the short unique ID of the asset
         * @param assetType (Optional) The type of asset
         * @param args (Optional) Arguments necessary to properly create the asset
         */
        public constructor( url: string, assetId?: string, assetType?: AssetType, args?: any ) {

            this.url = url;
            if ( assetId === undefined ) {
                this.assetId = AssetManager.getIdFromPath( url );
            } else {
                this.assetId = assetId;
            }
            this.assetType = assetType;
            this.args = args;

            this.state = ( ( url !== undefined ) ? AssetState.PENDING : AssetState.COMPLETED );
        }
    }
}