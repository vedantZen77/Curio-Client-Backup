/// <reference path="../../../interfaces/audio/IAudioAdapter.ts" />
/// <reference path="../audioClip.ts" />
/// <reference path="../audioSystem.ts" />
/// <reference path="../../core/baseIdentifiable.ts" />

module Zen.Wubius {

    /**
     * An adapter which acts as the middleman between audio action requests from a component and a web audio core which 
     * interfaces directly with an audio API. It interacts with the Web Audio interface via a [[WubiusWebAudioCore]].
     */
    export class WubiusWebAudioAdapter extends BaseIdentifiable implements IAudioAdapter {

        private _core: IAudioCore;

        /**
         * The maximum number of sounds that can play from this core at once.
         */
        public readonly maxConcurrentSounds: number;

        /**
         * Stands up a new adapter.
         * @param maxConcurrentSounds The max number of sounds that this source can play at once.
         */
        public constructor( maxConcurrentSounds: number ) {
            super();
            this.maxConcurrentSounds = maxConcurrentSounds;
            this.isListening = true;
            this._core = new WubiusWebAudioCore( this.maxConcurrentSounds );
        }

        /**
         * Cleans up references before object self destructs
         */
        public destroy(): void {
            this.unsubscribe( AudioSystem.MESSAGES.AssetDecoded );

            // _core is made in constructor.
            this._core.destroy();
            this._core = undefined;
            super.destroy();
        }

        /**
         * Performs update operations and calls update on the core.
         * @param dt The delta time since the last update call.
         */
        public update( dt: number ): void {
            this._core.update( dt );
        }

        /**
         * True if any instances of the specified clip are currently playing.
         * @param clipName The clip to check playback for.
         */
        public isPlaying( clipName: string ): boolean {
            return this._core.isPlaying( clipName );
        }

        /**
         * Plays the given sound by name.
         * @param clipName The name of the loop to be played.
         * @param category The category the clip should play in.
         * @param loop Whether the clip should loop automatically.
         * @param volume Optional. The volume to play the audio at, overriding any potential event-based 
         *               volume setting.
         * @param autoPlayOnLoad Optional. If true and a play is requested before the asset has loaded,
         *                       it should be 
         * queued. If false (default), pre-load play requests are ignored entirely.
         * @returns True if the sound was successfully played.
         */
        public play( clipName: string, category: string, loop: boolean, volume?: number, autoPlayOnLoad?: boolean ): boolean {
            if ( this._core ) {
                const clip = AudioSystem.getClip( clipName );
                if ( clip ) {
                    // zenDiagnostics.info( "[PLAY] WebAudio: " + clipName );
                    return this._core.play( clip, category, loop, volume );
                } else {
                    zenDiagnostics.error( "Play called with unknown clip name on WubiusWebAudioAdapter " +
                        "clipName is " + clipName + " and internal ID is " + this.zenId );
                    return false;
                }
            } else {
                return false;
            }
        }

        /**
         * Adjusts the volume of the sound
         * @param volume The volume the sound should be set to
         * @param clipName The name of the sound requiring volume adjustment
         */
        public setVolume( volume: number, clipName?: string ): void {
            if ( this._core ) {
                this._core.setVolume( volume, clipName );
            }
        }

        /**
         * Fades the given clip between the provided volumes over a duration.
         * @param clipName The name of the clip to be played.
         * @param category The category the faded clip should play in.
         * @param fromVolume The volume the sound should be at the beginning of the fade. This is 
         *                   most often 0 for fade-ins and 1 for fade-outs.
         * @param toVolume The volume the fade should end at. This is most often 1 for fade-ins 
         *                 and 0 for fade-outs.
         * @param duration The duration over which the fade should occur.
         * @param loop Whether this fade should loop. On each loop, the sound will again start
         *             at fromVolume and fade back down to toVolume.
         * @param stopOnFadeEnd Whether the sound should automatically stop playing when toVolume
         *                      is reached (instead of continuing at toVolume).
         * @returns True if the sound was successfully played.
         */
        public fade( clipName: string, category: string, fromVolume: number, toVolume: number, duration: number,
            loop: boolean, stopOnFadeEnd?: boolean ): boolean {
            if ( this._core ) {
                const clip: AudioClip = AudioSystem.getClip( clipName );

                if ( clip ) {
                    return this._core.fade( clip, category, fromVolume, toVolume, duration, loop, stopOnFadeEnd );
                } else {
                    zenDiagnostics.error( "Fade called with unknown clip name on WubiusWebAudioAdapter clipName is " +
                        clipName + " and internal ID is " + this.zenId );
                    return false;
                }

            } else {
                return false;
            }
        }

        /**
         * Stops instances of a specific clip.
         * @param clipName The name of the clip whose playing instances should be stopped.
         */
        public stop( clipName: string ): void {
            if ( this._core ) {
                this._core.stop( clipName );
            }
        }

        /**
         * Stops all sounds
         */
        public stopAll(): void {
            if ( this._core ) {
                this._core.stopAll();
            }
        }

        /**
         * Pauses play on instances of the specified clip.
         * @param clipName Optional. The name of the clip whose instance should be paused. If not specified, all clips are paused.
         */
        public pause( clipName?: string ): void {
            if ( this._core ) {
                this._core.pause( clipName );
            }
        }

        /**
         * Resumes play on instances of the specified clip.
         * @param clipName The name of the clip whose instances should resume play. If not specified, all clips are resumed.
         */
        public resume( clipName?: string ): void {
            if ( this._core ) {
                this._core.resume( clipName );
            }
        }

        /**
         * Returns the volume of instances of the specified clip.
         * @param clipName Optional. The clip whose volumes should be retrieved. If not specified, the volumes of all clips are retrieved instead.
         */
        public getVolume( clipName: string ): number[] {
            if ( this._core ) {
                return this._core.getVolume( clipName );
            }
            return undefined;
        }

        /**
         * Sets the muted boolean value of all clips playing in the given category. This will generally be called as the result of a
         * message subscription (i.e. as a subscription to global or category-specific mute events).
         * @param category The category whose mute state is being set.
         * @param mute The muted value of the provided category (true if it will be muted).
         */
        public setCategoryMute( category: string, mute: boolean ): void {
            this._core.setCategoryMute( category, mute );
        }

        /**
         * Gets the playback times for playing clips, optionally only for instances of a specific clip.
         * @param clipName Optional. The name of the clip to retrieve playback times for.
         * @returns The playback times for the specific clip, or for all clips if no clip is provided.
         */
        public getPlaybackTime( clipName?: string ): number[] {
            return this._core.getPlaybackTime( clipName );
        }

        /**
         * Sets the playback times for playing clips, optionally only for instances of a specific clip.
         * @param clipName Optional. The name of the clip to set playback times for. If not provided, all clips have their playback time set.
         */
        public setPlaybackTime( clipName: string, time: number ): void {
            return this._core.setPlaybackTime( clipName, time );
        }
    }
}
