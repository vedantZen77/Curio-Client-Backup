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

            const hasWebAudio = AudioSystem.checkWebAudioSupport();

            // If there is no web audio support, we cannot play sound, but we must not block
            // the asset pipeline. Mark this asset as "loaded" so asset sets can complete.
            if ( !hasWebAudio ) {
                asset.assetData = undefined;
                AssetManager.setAssetAsLoaded( asset );
                return true;
            }

            const queue = new createjs.LoadQueue();
            actualUrl += AudioSystem.preferredAudioCodec;

            // Normal successful load path
            queue.on( "fileload", this.onLoadComplete, this );

            // If the specific file fails (network/codec/server issue), still mark it as loaded
            // so the owning asset set can complete and the game does not hang in PRELOAD.
            queue.on( "error", ( event: any ) => {
                // Best-effort recovery of the asset reference from the event; fall back to the
                // original asset if the event payload is different than expected.
                const failedAsset: Asset = ( event && event.data && event.data.item && event.data.item.asset )
                    ? event.data.item.asset
                    : asset;

                failedAsset.assetData = undefined;
                AssetManager.setAssetAsLoaded( failedAsset );
            }, this );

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
