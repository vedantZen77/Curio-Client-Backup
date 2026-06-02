/// <reference path="../audioSpriteInfo.ts" />
/// <reference path="../audioClip.ts" />
/// <reference path="../../../interfaces/audio/IAudioAdapter.ts" />

module Zen.Wubius {

    /**
     * An HTML5 audio adapter for those pesky problem browsers (UC Mobile/IE 11). Resolves a few timeline issues and performs other such middleman
     * operations before passing audio requests down to an [[WubiusHTML5AudioCore]].
     */
    export class WubiusHTML5AudioAdapter extends BaseIdentifiable implements IAudioAdapter {

        private _core: IAudioCore;

        /**
         * The maximum number of sounds that can be played
         */
        public readonly maxConcurrentSounds: number;

        /**
         *  Whether the sound loops
         */
        public isLoop: boolean;

        /**
         * Stands up a new adapter.
         * @param maxConcurrentSounds The max number of sounds that this source can play at once.
         */
        public constructor( maxConcurrentSounds: number ) {
            super();
            this.maxConcurrentSounds = maxConcurrentSounds;
            this.isListening = true;
            this._core = new WubiusHTML5Core( this.maxConcurrentSounds );
        }

        /**
         * Destroy owned objects and clean up refs
         */
        public destroy(): void {

            // _core is made in the constructor
            this._core.destroy();
            this._core = undefined;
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
         * Plays the named clip.
         * @param clipName The clip that should be played.
         * @param category The category the clip should play in.
         * @param loop Whether the played clip should loop automatically.
         * @param volume The volume the sound should be played at.
         * @returns True if the fade was started or queued successfully.
         */
        public play( clipName: string, category: string, loop: boolean, volume: number = 1 ): boolean {
            if ( this._core ) {
                const clip: AudioClip = AudioSystem.getClip( clipName );

                // If this is a sprite and we are in IE, add some buffer time since IE sucks at handling audio properly.
                if ( clip ) {
                    // zenDiagnostics.info( "[PLAY] HTML5: " + clipName );
                    return this._core.play( clip, category, loop, volume );
                } else {
                    zenDiagnostics.error( "Play called with unknown clip name on WubiusHTML5AudioAdapter clipName is " +
                        clipName + " and internal ID is " + this.zenId );
                    return false;
                }

            } else {
                return false;
            }
        }

        /**
         * Fades clip instances between volumes over a duration.
         * @param clipName The clip that should be faded out.
         * @param category The category the faded clip should play in.
         * @param fromVolume The volume the fade should start out at.
         * @param toVolume The target volume that the clips should end up at when the fade ends.
         * @param duration How long the clip should take to occur.
         * @param loop Whether the fade should play on loop, restarting at fromVolume whenever it reaches toVolume.
         * @param stopOnFadeEnd Optional. True if playback should be forced to stop once the fade is completed.
         * @returns True if the fade was started successfully.
         */
        public fade( clipName: string, category: string, fromVolume: number, toVolume: number,
            duration: number, loop: boolean, stopOnFadeEnd?: boolean ): boolean {
            if ( this._core ) {
                const clip: AudioClip = AudioSystem.getClip( clipName );

                if ( clip ) {
                    return this._core.fade( clip, category, fromVolume, toVolume, duration, loop, stopOnFadeEnd );
                } else {
                    zenDiagnostics.error( "Fade called with unknown clip name on WubiusHTML5AudioAdapter clipName is " +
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
         * Stops all clips playing on this core.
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
         * @returns The volumes of all of this controller's instances of the specified clip, or of all clips if no clip is specified.
         */
        public getVolume( clipName: string ): number[] {
            if ( this._core ) {
                return this._core.getVolume( clipName );
            }
            return undefined;
        }

        /**
         * Adjusts the volume of playing clips, optionally only for instances of a specific clip.
         * @param volume The new volume that the clips should be set to.
         * @param clipName Optional. The clip whose volume should be changed. If not provided, all clips have their volume changed.
         */
        public setVolume( volume: number, clipName?: string ): void {
            if ( this._core ) {
                this._core.setVolume( volume, clipName );
            }
        }

        /**
         * Sets the mute state for a specific category in the core.
         * @param category The category which should be muted.
         * @param mute The new mute state for the specified category.
         */
        public setCategoryMute( category: string, mute: boolean ): void {
            if ( this._core ) {
                this._core.setCategoryMute( category, mute );
            }
        }

        /**
         * Gets the playback times for playing clips, optionally only for instances of a specific clip.
         * @param clipName Optional. The name of the clip to retrieve playback times for.
         * @returns The playback times of all of this controller's instances of the specified clip, or of all clips if no clip is specified.
         */
        public getPlaybackTime( clipName?: string ): number[] {
            if ( this._core ) {
                return this._core.getPlaybackTime( clipName );
            }
            return undefined;
        }

        /**
         * Sets the playback times for playing clips, optionally only for instances of a specific clip.
         * @param clipName The name of the clip to set playback times for.
         * @param time The new playback time that the specified clip should be set to.
         */
        public setPlaybackTime( clipName: string, time: number ): void {
            if ( this._core ) {
                return this._core.setPlaybackTime( clipName, time );
            }
        }
    }
}