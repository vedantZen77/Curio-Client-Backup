/// <reference path="baseAssetLoader.ts" />
/// <reference path="../assetTypes.ts" />
/// <reference path="../assetManager.ts" />

module Zen {

    /**
     * Asset loader for sound buffers (.mp3, .ogg, etc...)
     */
    export class SoundAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.SOUND;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "SoundAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {

            // If there is no web audio support, sound cannot be play. Signal that the loader has handled this, but do not request the asset.
            if ( !AudioSystem.checkWebAudioSupport() ) {
                return true;
            }

            const queue = new createjs.LoadQueue();
            actualUrl += AudioSystem.preferredAudioCodec;
            queue.on( "fileload", this.onLoadComplete, this );
            queue.loadFile( { id: asset.assetId, asset, src: actualUrl, type: createjs.Types.BINARY } );
            queue.load();
            return true;
        }

        private onLoadComplete( data: any ): void {
            let asset: Asset = data.item.asset;

            // "data.result" is returned as an ArrayBuffer
            asset.assetData = data.result;
            AssetManager.setAssetAsLoaded( asset );
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.SoundAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.SoundAssetLoader(), ".mp3" );
Zen.AssetManager.registerExtensionLoader( new Zen.SoundAssetLoader(), ".ogg" );
Zen.AssetManager.registerExtensionLoader( new Zen.SoundAssetLoader(), ".m4a" );
