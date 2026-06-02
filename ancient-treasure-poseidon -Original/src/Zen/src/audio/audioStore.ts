/// <reference path="audioSystem.ts" />
/// <reference path="../core/baseIdentifiable.ts" />

module Zen {

    /**
     * Composite type of all types of audio buffers that are accepted by the audio system. Which subtype is used will 
     * depend on the audio API that gets used, which will depend on the capabilities of the audio system.
     */
    export type AudioBufferType = AudioBuffer | HTMLAudioElement;

    /**
     * Class that acts like a data structure to store refrences to decoded audio assets and audio tags. 
     * Use decodeAsset() to store an asset.
     */
    export class AudioStore extends BaseIdentifiable {

        private static _instance: AudioStore;

        /**
         * Maps an asset's name (the key) to the decoded audio data representing it.
         */
        private _assetMap: Dictionary<AudioBufferType>;

        /**
         * Stands up a new store and automatically sets up the asset message subscription.
         */
        private constructor() {
            super();

            if ( AudioStore._instance !== undefined ) {
                zenDiagnostics.warn( "AudioSystem::constructor() - singleton already exists" );
                return AudioStore._instance;
            }

            AudioStore._instance = this;
            this._assetMap = {};
            this.registerSubscriptions( [AssetManager.Messages.AssetLoaded] );
        }

        /**
         * Clean up stored asset data, removes message subscriptions and runs super destroying zens awareness of this 
         * object. Rather than destroy, use unload if you wish to simply erase the stored data.
         */
        public destroy() {
            this.unload();
        }

        /**
         * Generates the audio store instance.
         */
        public static initialize(): void {

            // The declared variable 'audioStore' below is just a temp assignment to inittialize the AudioStore.
            let audioStore = new AudioStore();
        }

        /**
         * Gets the singleton audio store instance.
         */
        public static get instance(): AudioStore {
            return AudioStore._instance;
        }

        /**
         * Cleans up the stored assets and messaging without destroying anything
         */
        public unload(): void {
            this.unregisterSubscriptions( [AssetManager.Messages.AssetLoaded] );
            for ( const asset in this._assetMap ) {
                if ( this._assetMap.hasOwnProperty( asset ) ) {
                    this._assetMap[asset] = undefined;
                }
            }
            this._assetMap = undefined;
        }

        /**
         * Retrieves a previously stored audio asset.
         * @param key The name of the asset to return.
         * @returns The decoded audio asset, ready for playing.
         */
        public getAsset( key: string ): AudioBufferType {
            return this._assetMap[key];
        }

        /**
         * Decodes an audio asset (if needed) and stores it, creating an audio tag if we're using HTML5 audio and decoding into an audio buffer for web audio.
         * @param key The key under which the asset should be stored. Normally the file name.
         * @param data The data to store. Fallback audio will store in an audio tag which is duplicated as needed, but ArrayBuffers need decoding for Web Audio.
         * @param audioContext Only used for ArrayBuffers that need decoding. This audio context will take the compressed ArrayBuffer and handle it accordingly.
         */
        public decodeAsset( key: string, data: ArrayBuffer, audioContext?: AudioContext ): void {
            if ( !this._assetMap ) {
                zenDiagnostics.warn( "AudioStore::decodeAsset() - AudioBufferStore has no asset map!" );
                return;
            } else if ( !!key === false || this._assetMap[key] ) {
                zenDiagnostics.warn( "AudioStore::decodeAsset() - Key is invalid or already exists!" );
                return;
            } else if ( data instanceof ArrayBuffer && !audioContext ) {
                zenDiagnostics.warn( "AudioStore::decodeAsset() - an array buffer wasn't decoded because the audio context isn't valid!" );
                return;
            }

            // Audio tags are stored directly, but buffers need to be decoded then stored via Promise.
            audioContext.decodeAudioData( data,
                ( buffer: AudioBuffer ) => this.onAssetDecoded( buffer, key ),
                ( reason: any ) => zenDiagnostics.warn( "AudioStore::decodeAsset() - decoding failed for", key ) );
        }

        /**
         * Gets the play length of the asset with the given name.
         * @param assetName The name of the asset whose length should be retrieved.
         * @returns The length of the requested asset in seconds.
         */
        public getAssetDuration( assetName: string ): number {
            if ( this._assetMap[assetName] !== undefined ) {
                return this._assetMap[assetName].duration;
            }
            return 0;
        }

        /**
         * Automatic message handler. This is automatically called via the automatic message callback router when a 
         * message with the code "AssetLoaded" is received.
         * @param message The receive message containing info about the loaded asset.
         * @returns True if the message was handled, meaning it was an audio asset.
         */
        private onAssetLoaded( message: IMessage ): boolean {
            const asset = ( message.parcel as Asset );

            if ( asset && ( asset.assetType === AssetType.SOUND ) ) {
                this.decodeAsset( asset.assetId, asset.assetData, AudioSystem.context );
                return true;
            } else {
                return false;
            }
        }

        /**
         * Called via callback when an audio buffer finishes decoding. Only used for Web Audio.
         * @param decodedBuffer The decoded data that should be stored in our map.
         * @param key The key under which the decoded data should be stored.
         */
        private onAssetDecoded( decodedBuffer: AudioBuffer, key: string ): void {
            if ( !decodedBuffer ) {
                zenDiagnostics.warn( "AudioStore - the decoded buffer was invalid for", key );
                return;
            }

            // Store the decoded asset but without the audio codec. Codec is abstracted to the loading.
            if ( key.indexOf( AudioSystem.preferredAudioCodec ) !== -1 ) {
                key.replace( AudioSystem.preferredAudioCodec, "" );
            }
            this._assetMap[key] = decodedBuffer;

            // Notify the system that an asset has loaded with the source as the payload.
            Message.postPriority( AudioSystem.MESSAGES.AssetDecoded, key );
            Message.postPriority( AudioSystem.MESSAGES.AssetDecoded + ":"  + key );
        }
    }
}
