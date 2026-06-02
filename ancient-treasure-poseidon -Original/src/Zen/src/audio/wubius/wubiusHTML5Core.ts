/// <reference path="../../../interfaces/audio/IAudioCore.ts" />
/// <reference path="../audioSystem.ts" />
/// <reference path="../audioClip.ts" />
/// <reference path="../audioEnums.ts" />
/// <reference path="wubiusFadeContext.ts" />
/// <reference path="html5PlaybackContext.ts" />

module Zen.Wubius {

    /**
     * Wubius HTML5 Audio handler. Directly interfaces with audio elements and receives its commands from [[WubiusHTML5AudioAdapter]].
     */
    export class WubiusHTML5Core implements IAudioCore {

        private _divBaseTag: HTMLDivElement;
        private _audioTagPool: HTMLAudioElement[];
        private _playbackContexts: HTML5PlaybackContext[];

        /**
         * The max number of sounds that can be played from this core simultaneously.
         */
        public readonly maxConcurrentSounds: number;

        /**
         * Initializes a new instance of [[WubiusHTML5Core]].
         * @param maxConcurrentSounds How many sounds can play at on time from this core.
         */
        public constructor( maxConcurrentSounds: number ) {
            this.maxConcurrentSounds = maxConcurrentSounds;
            this._playbackContexts = [];
            this._audioTagPool = [];
            this._divBaseTag = this.createBaseDivTag();
            this.createAudioTagPool();
        }

        /**
         * Cleans up references before objct self destructs
         */
        public destroy(): void {
            this.stopAll();

            for ( const playback of this._playbackContexts ) {
                this.removePlayback( playback );
            }

            if ( this._divBaseTag !== undefined ) {
                this._divBaseTag.parentElement.removeChild( this._divBaseTag );
            }

            this._divBaseTag = undefined;
            this._playbackContexts = undefined;
        }

        /**
         * Generic update method. Goes through each playback context and updates things like fades and end times.
         * @param dt Delta time since the last update, in seconds.
         */
        public update( dt: number ): void {

            // Perform updates on each playback context.
            for ( const playback of this._playbackContexts ) {

                // If the end time has reached zero, either loop or end the audio depending on its settings.
                if ( playback.isComplete ) {
                    if ( playback.audioTag.loop === true ) {
                        playback.audioTag.currentTime = playback.clip.start;
                    } else {
                        this.removePlayback( playback );
                    }
                }

                // Update fade if the context has one
                if ( playback.fadeContext !== undefined ) {
                    this.handleFadeStep( playback, dt );
                }
            }
        }

        /**
         * Plays a sound from the source and returns a boolean representing the play success.
         * @param clip The clip that should be played.
         * @param category The category the clip should be played from.
         * @param loop Optional. True if this clip should loop. Defaults to false.
         * @param volume Optional. Volume as a scalar from 0 to 1. Defaults to 1.
         * @returns True if the clip started playing successfully.
         */
        public play( clip: AudioClip, category: string, loop: boolean = false, volume: number = 1 ): boolean {
            if ( this._playbackContexts.length >= this.maxConcurrentSounds ) {
                zenDiagnostics.warn( "Unable to play clip", clip.name, "due to max sound limit being reached." );
                return false;
            }

            // Try to get an available audio tag. This should always work but if not return false since play failed.
            const nextAudioTag = this.popFromPool();
            if ( nextAudioTag !== undefined ) {
                const newPlayback = new HTML5PlaybackContext( clip, category, volume, loop, nextAudioTag, this );

                // TODO: Call play within the context when it's created instead of out here.
                if ( !AudioSystem.isPaused ) {
                    newPlayback.play();
                }
                this._playbackContexts.push( newPlayback );
                return true;
            } else {
                return false;
            }
        }

        /**
         * Stops all playback contexts that are playing a specific clip.
         * @param clipName The name of the clip whose play instances should be stopped.
         */
        public stop( clipName: string ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                this.removePlayback( playback );
            } );
        }

        /**
         * Stops ALL tracks
         */
        public stopAll(): void {
            for ( let i = this._playbackContexts.length - 1; i >= 0; --i ) {
                this.removePlayback( this._playbackContexts[i] );
            }
        }

        /**
         * Fades clip instances between volumes over a duration.
         * @param clipName The clip that should be faded out.
         * @param category The category the faded clip should play in.
         * @param fromVolume The volume the fade should start out at.
         * @param toVolume The target volume that the clips should end up at when the fade ends.
         * @param duration How long the clip should take to occur.
         * @param loop Optional. True if the clip should loop if it is started by this fade. Defaults to false.
         * @param stopOnFadeEnd Optional. True if playback should be forced to stop once the fade is completed.
         * @returns True if the fade was started successfully. False if something went wrong or the fade was skipped due to a mute.
         */
        public fade( clip: AudioClip, category: string, fromVolume: number, toVolume: number, duration: number,
            loop: boolean = false, stopOnFadeEnd?: boolean ): boolean {

            // fromVolume can be undefined if the fade should be relative to the clip's volume
            let actualFromVolume = fromVolume || 0;

            // If no instance of the faded clip is playing, it should be played first. Additionally, fromVolume can be excluded for fades
            // to make them fade from the current volume, but if no clip is playing and fromVolume isn't given then we should start it at 1.
            if ( !this.isPlaying( clip.name ) ) {
                this.play( clip, category, loop, actualFromVolume );
            }

            // Make sure the dif in volume is non negligible amount before trying to process a fade. If it is small, just set the volume.
            const negligibleAmount: number = 0.001;
            let fadedAnyClips = false;

            // Create a new fade context for each matching clip
            this.playbacksForClip( clip.name ).forEach( ( playback ) => {

                // If no fromVolume was provided we assume its relative to the current volume
                actualFromVolume = fromVolume;
                if ( fromVolume === undefined || fromVolume < 0 ) {
                    actualFromVolume = playback.volume;
                }
                const fadeVolDif: number = Math.abs( actualFromVolume - toVolume );

                // If the fade volume difference is negligible, we just forcibly set the volume instead of performing the fade
                if ( fadeVolDif > negligibleAmount ) {
                    playback.fadeContext = new WubiusFadeContext( actualFromVolume, toVolume, duration, stopOnFadeEnd );
                    playback.volume = actualFromVolume;
                } else {
                    playback.volume = toVolume;

                    if ( stopOnFadeEnd ) {
                        this.removePlayback( playback );
                    }
                }

                // We return true if the fades were actually performed, meaning the overall fade amount was notable.
                if ( fadeVolDif > negligibleAmount ) {
                    fadedAnyClips = true;
                }
            } );

            return fadedAnyClips;
        }

        /**
         * Gets the current timeline position of playing clips, optionally only for instances of a specific clip.
         * @param clipName Optional. The clip to retrieve playback times for.
         * @returns The current playback time for all contexts, or just those playing the specified clip if one is provided.
         */
        public getPlaybackTime( clipName?: string ): number[] {
            const response: number[] = [];

            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                response.push( playback.audioTag.currentTime );
            } );

            return response;
        }

        /**
         * Sets the playback time for contexts playing a certain clip.
         * @param clip The clip to set the playback time for.
         * @param time The desired new playback time in seconds.
         */
        public setPlaybackTime( clipName: string, time: number ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                playback.audioTag.currentTime = playback.clip.start + ( time % playback.clip.duration );
            } );
        }

        /**
         * Pauses playing clips, optionally only instances of a specific clip.
         * @param clipName Optional. The clip to pause. If not specified, ALL clips are paused.
         */
        public pause( clipName?: string ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                playback.paused = true;
            } );
        }

        /**
         * Resumes playing clips, optionally only instances of a specific clip.
         * @param clipName Optional. The clip to resume. If not specified, ALL clips are resumed.
         */
        public resume( clipName?: string ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                playback.paused = false;
            } );
        }

        /**
         * Gets the volume of clips, optionally only instances of a specific clip.
         * @param clipName Optional. The clip to retrieve volumes for.
         * @returns The current volume for all contexts, or just those playing the specified clip if one is provided.
         */
        public getVolume( clipName?: string ): number[] {
            const response: number[] = [];

            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                response.push( playback.volume );
            } );

            return response;
        }

        /**
         * Sets the volume of all instances of the specified clip.
         * @param newVolume The new volume the clips should play at as a scalar from 0 to 1.
         * @param clipName The clip to set the volume for.
         */
        public setVolume( newVolume: number, clipName: string ): void {

            // Clamp volume between 0 and 1.
            newVolume = Math.min( 1, Math.max( newVolume, 0 ) );

            // Loop contexts playing the specified clip and set their volumes.
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                playback.volume = newVolume;
            } );
        }

        /**
         * Sets the mute state for a category.
         * @param category The name of the category whose mute state should be updated.
         * @param mute The new mute state for the category, true if it should be muted.
         */
        public setCategoryMute( category: string, mute: boolean ): void {
            this._playbackContexts.forEach( ( playback ) => {
                if ( playback.category === category ) {
                    playback.isMuted = mute;
                }
            } );
        }

        /**
         * True if any instances of the specified clip are currently playing.
         * @param clipName The clip to check playback for.
         */
        public isPlaying( clipName: string ): boolean {
            const playbacks = this.playbacksForClip( clipName );
            for ( const playback of playbacks ) {
                if ( playback.clip.name === clipName ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Cleans up a playback context, disconnecting it and removing it from the internal playback array.
         * @param playback The playback context to remove.
         */
        public removePlayback( playback: HTML5PlaybackContext ) {
            const playbackIndex = this._playbackContexts.indexOf( playback );
            if ( playbackIndex >= 0 ) {
                this.returnToPool( playback.audioTag );
                playback.destroy();
                this._playbackContexts.splice( playbackIndex, 1 );
                playback = undefined;
            }
        }

        /**
         * Creates the basic div tag that acts as the container for this core's audio tag elements.
         * @returns The base div element.
         */
        private createBaseDivTag(): HTMLDivElement {
            const div: HTMLDivElement = document.createElement( "div" );
            document.body.appendChild( div );
            return div;
        }

        /**
         * Creates an audio tag pool based on the max concurrent sounds.
         */
        private createAudioTagPool(): void {
            let startingPoolCount = 10;
            if ( Utilities.exists( this.maxConcurrentSounds ) && this.maxConcurrentSounds > 0 ) {
                startingPoolCount = this.maxConcurrentSounds;
            }
            for ( let i = 0; i < startingPoolCount; i++ ) {
                const audioTag = new Audio();
                this._divBaseTag.appendChild( audioTag );
                this._audioTagPool.push( audioTag );
            }
        }

        /**
         * Removes an audio tag from the pool of available tags.
         */
        private popFromPool(): HTMLAudioElement {
            if ( this._audioTagPool.length > 0 ) {
                return this._audioTagPool.pop();
            } else {
                const audioTag = new Audio();
                this._divBaseTag.appendChild( audioTag );
                return audioTag;
            }
        }

        /**
         * Stops an audio tag and returns it to the pool of available tags.
         * @param audioTag The audio tag to return to the pool.
         */
        private returnToPool( audioTag: HTMLAudioElement ): void {

            try {
                audioTag.currentTime = 0;
                audioTag.pause();
                this._audioTagPool.push( audioTag );
            } catch {
                // if there is an issue recycling the tag, just destroy it. The core will make new ones if needed on demand.
                let index = this._audioTagPool.indexOf( audioTag );

                if ( index >= 0 ) {
                    this._audioTagPool.splice( index, 1 );

                    if ( audioTag.parentElement ) {
                        audioTag.parentElement.removeChild( audioTag );
                    }

                    audioTag = undefined;
                }
            }
        }

        /**
         * Handles a single fade tick for a specific playback context.
         * @param playbackContext The playback context whose fade context should be handled.
         * @param dt The delta time that has passed since the last step.
         */
        private handleFadeStep( playbackContext: HTML5PlaybackContext, dt: number ): void {
            const fadeContext: WubiusFadeContext = playbackContext.fadeContext;
            if ( fadeContext === undefined ) {
                return;
            }

            // The first frame is skipped to ensure all values can be updated before the fade begins.
            if ( !fadeContext.hasSkippedFrame ) {
                fadeContext.hasSkippedFrame = true;
                return;
            }

            let fadeFinishing: boolean = false;

            // Check if fade is ending and adjust dt so that we dont go over volume changes if the end is eclipsed.
            if ( fadeContext.currentTime > fadeContext.duration ) {
                fadeFinishing = true;
                dt -= fadeContext.currentTime - fadeContext.duration;
            }

            // Check if volume has already reached or surpassed what it fades to before we expected it to.
            if ( fadeContext.fromVolume < fadeContext.toVolume && playbackContext.volume >= fadeContext.toVolume ) {
                fadeFinishing = true;
                dt = 0;
            } else if ( fadeContext.toVolume < fadeContext.fromVolume && playbackContext.volume <= fadeContext.toVolume ) {
                fadeFinishing = true;
                dt = 0;
            }

            fadeContext.currentTime += dt;

            // Calculate the difference in volume for this time step.
            const difVolTotal: number = fadeContext.toVolume - fadeContext.fromVolume;
            const newVol: number = fadeContext.fromVolume + ( Math.sin( ( Math.PI / 2 * ( fadeContext.currentTime / fadeContext.duration ) ) ) * difVolTotal );

            playbackContext.volume = newVol;

            // Handle the fade's completion based on its settings
            if ( fadeFinishing ) {

                // Stop on end means the playback is hard stopped once the fade is over
                if ( fadeContext.stopOnEnd === true ) {
                    this.removePlayback( playbackContext );

                    // Otherwise, let the source continue and get rid of the fade context
                } else {
                    playbackContext.volume = fadeContext.toVolume;
                    playbackContext.fadeContext = undefined;
                }
            }
        }

        /**
         * Returns a list of all playback contexts that are playing an instance of the specified clip.
         * @param clipName The name of the clip to return contexts for.
         */
        private playbacksForClip( clipName: string ): HTML5PlaybackContext[] {
            let response;
            if ( clipName === undefined ) {
                response = this._playbackContexts;
            } else {
                response = this._playbackContexts.filter( ( playback ) => {
                    return playback.clip.name === clipName;
                } );
            }
            return response;
        }
    }
}