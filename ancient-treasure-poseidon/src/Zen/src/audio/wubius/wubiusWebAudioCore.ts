/// <reference path="../../../interfaces/audio/IAudioCore.ts" />
/// <reference path="../audioSystem.ts" />
/// <reference path="../audioClip.ts" />
/// <reference path="../audioEnums.ts" />
/// <reference path="wubiusFadeContext.ts" />
/// <reference path="webAudioPlaybackContext.ts" />

module Zen.Wubius {

    /**
     * Wubius Web Audio handler. Directly interfaces with the audio API and receives its commands from [[WubiusWebAudioAdapter]].
     */
    export class WubiusWebAudioCore implements IAudioCore {

        private _playbackContexts: WebAudioPlaybackContext[];

        /**
         * The max number of sounds that this core can play simultaneously.
         */
        public readonly maxConcurrentSounds: number;

        /**
         * Initializes a new instance of [[WubiusWebAudioCore]]
         * @param maxConcurrentSounds How many sounds can play at on time from this core.
         */
        public constructor( maxConcurrentSounds: number ) {
            this.maxConcurrentSounds = maxConcurrentSounds;
            this._playbackContexts = [];
        }

        /**
         * Stop playing, disconnect and clean up refs
         */
        public destroy() {
            for ( let i = this._playbackContexts.length - 1; i >= 0; --i ) {
                this.removePlayback( this._playbackContexts[i] );
            }
            this._playbackContexts = undefined;
        }

        /**
         * Generic update method. Goes through each playback context and updates things like fades and end times.
         * @param dt Delta time since the last update, in seconds.
         */
        public update( dt: number ): void {
            this._playbackContexts.forEach( ( playback: WebAudioPlaybackContext ) => {
                // Skip paused audio tags, they don't need updates.
                if ( !playback.isPlaying ) {
                    return;
                }

                playback.currentTime += dt;

                // If the end time has reached zero, either let it loop or end the audio depending on its settings.
                if ( playback.currentTime >= playback.clip.end ) {
                    // For looping audio, just reset the time until end.
                    if ( playback.loop ) {
                        playback.currentTime = playback.clip.start;
                        // Otherwise, it should be removed upon ending.
                    } else {
                        this.removePlayback( playback );
                    }
                }

                // Handle fades for playback contexts that have one.
                if ( playback.fadeContext !== undefined ) {
                    this.handleFadeStep( playback, dt );
                }
            } );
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
            // We can't play if the context isn't registered.
            if ( AudioSystem.context === undefined ) {
                zenDiagnostics.warn( "Unable to play clip", clip.name, "because the audio context is invalid or not ready." );
                return false;
            } else if ( this._playbackContexts.length >= this.maxConcurrentSounds ) {
                zenDiagnostics.warn( "Unable to play clip", clip.name, "due to max sound limit being reached." );
                return false;
            }

            const newPlayback = new WebAudioPlaybackContext( clip, category, volume, loop );

            // Subscribe to its source node's end event to call our own.
            const self = this;
            newPlayback.sourceNode.onended = () => {
                self.onSoundEnd( newPlayback );
            };

            // Start and store the new context.
            this.startPlayback( newPlayback );
            newPlayback.isPlaying = true;
            this._playbackContexts.push( newPlayback );

            return true;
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
         * Stops ALL playback contexts.
         */
        public stopAll(): void {
            for ( let i = this._playbackContexts.length - 1; i >= 0; --i ) {
                this.removePlayback( this._playbackContexts[i] );
            }
        }

        /**
         * Fades the volumne for a specified sound
         * @param clip The clip to fade.
         * @param category The category that the faded clip should play in or is already playing in.
         * @param fromVolume Starting volume for the fade.
         * @param toVolume Ending volume for the fade.
         * @param duration How long the fade should take, in seconds.
         * @param loop Optional. True if the clip should loop if it is started by this fade. Defaults to false.
         * @param stopOnFadeEnd Optional. True if the clip should stop once the fade ends.
         * @returns True if the fade was started successfully.
         */
        public fade( clip: AudioClip, category: string, fromVolume: number, toVolume: number, duration: number,
            loop: boolean = false, stopOnFadeEnd?: boolean ): boolean {
            // We can't play if the context isn't registered.
            if ( AudioSystem.context === undefined ) {
                zenDiagnostics.warn( "Unable to fade clip", clip.name, "because the audio context is invalid or not ready." );
                return false;
            }

            // fromVolume can be undefined if the fade should be relative to the clip's volume
            let actualFromVolume = fromVolume || 0;

            // If no instance of the faded clip is playing, it should be played first. Additionally, fromVolume can be excluded for fades
            // to make them fade from the current volume, but if no clip is playing and fromVolume isn't given then we should start it at 0.
            if ( !this.isPlaying( clip.name ) ) {
                this.play( clip, category, loop, actualFromVolume );
            }

            // Make sure the dif in volume is non negligible amount before trying to process a fade. If it is small, just set the volume.
            const negligibleAmount: number = 0.001;
            let fadedAnyClips = false;

            // Create a new fade context for each matching clip
            this.playbacksForClip( clip.name ).forEach( ( playback ) => {
                // If no fromVolume was provided we assume its relative to the current volume
                if ( fromVolume === undefined || fromVolume < 0 ) {
                    actualFromVolume = playback.volume;
                }
                const fadeVolDif: number = Math.abs( actualFromVolume - toVolume );

                // If the fade volume difference is negligible, we just forcibly set the volume instead of performing the fade
                if ( fadeVolDif >= negligibleAmount ) {
                    playback.fadeContext = new WubiusFadeContext( actualFromVolume, toVolume, duration, stopOnFadeEnd );
                    playback.volume = actualFromVolume;
                } else {
                    playback.volume = toVolume;

                    if ( stopOnFadeEnd ) {
                        playback.isPlaying = false;

                        // In iOS/safari when spamming taps the playback can get into a bad state.
                        // Also typescrtipt doesnt know this property so there is a forced cast to any.
                        // If the property exists and it is less than 3 (PLAYBACK_FINSIHED) then we are safe.
                        if ( ( playback.sourceNode as any ).playbackState === undefined || ( playback.sourceNode as any ).playbackState < 3 ) {
                            playback.sourceNode.stop();
                        }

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
                response.push( playback.currentTime - playback.clip.start );
            } );

            return response;
        }

        /**
         * Sets the playback time for contexts playing a certain clip.
         * @param clipName The clip to set the playback time for.
         * @param time The desired new playback time in seconds within the timeline of the clip.
         */
        public setPlaybackTime( clipName: string, time: number ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                playback.currentTime = playback.clip.start + ( time % playback.clip.duration );
                // If playback is actually running on the clip, we need to stop and resume it at the new time.
                // Thanks Web Audio for not having timeline tracking.
                if ( playback.isPlaying ) {
                    playback.sourceNode.stop();
                    playback.setupAudioNodes();

                    // Passing a duration to a looping node forces it to stop in that amount of time instead of looping.
                    if ( playback.loop ) {
                        playback.sourceNode.start( AudioSystem.context.currentTime, playback.currentTime );
                    } else {
                        playback.sourceNode.start(
                            AudioSystem.context.currentTime, playback.currentTime, playback.clip.duration - ( playback.currentTime - playback.clip.start ) );
                    }
                }
            } );
        }

        /**
         * Pauses playing clips, optionally only instances of a specific clip.
         * @param clipName Optional. The clip to pause. If not specified, ALL clips are paused.
         */
        public pause( clipName?: string ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                if ( playback.isPlaying ) {
                    playback.isPlaying = false;
                    playback.sourceNode.stop();
                }
            } );
        }

        /**
         * Resumes playing clips, optionally only instances of a specific clip.
         * @param clipName Optional. The clip to resume. If not specified, ALL clips are resumed.
         */
        public resume( clipName?: string ): void {
            this.playbacksForClip( clipName ).forEach( ( playback ) => {
                if ( !playback.isPlaying ) {
                    playback.setupAudioNodes();

                    // Passing a duration to a looping node forces it to stop in that amount of time instead of looping.
                    if ( playback.loop ) {
                        playback.sourceNode.start( AudioSystem.context.currentTime, playback.currentTime );
                    } else {
                        playback.sourceNode.start(
                            AudioSystem.context.currentTime, playback.currentTime, playback.clip.duration - ( playback.currentTime - playback.clip.start ) );
                    }

                    playback.isPlaying = true;
                }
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
         * @returns True if any instances of the specified clip are playing.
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
         * Start play on a playback context based while respecting its audio parameters.
         * @param playback The playback context whose source node should be played.
         */
        private startPlayback( playback: WebAudioPlaybackContext ): void {
            // Passing a duration to a looping node forces it to stop in that amount of time instead of looping, so omit duration for loops.
            if ( playback.loop ) {
                playback.sourceNode.start( AudioSystem.context.currentTime, playback.currentTime );
            } else {
                playback.sourceNode.start(
                    AudioSystem.context.currentTime, playback.currentTime, playback.clip.duration - ( playback.currentTime - playback.clip.start ) );
            }
        }

        /**
         * Called when a playback finishes playing its sound.
         * @param playback The playback context which finished playing.
         */
        private onSoundEnd( playback: WebAudioPlaybackContext ): void {
            if ( !playback || !playback.isPlaying || playback.loop || !this._playbackContexts ) {
                return;
            }
            this.removePlayback( playback );
        }

        /**
         * Cleans up a playback context, disconnecting it and removing it from the internal playback array.
         * @param playback The playback context to remove.
         */
        private removePlayback( playback: WebAudioPlaybackContext ): void {
            const playbackIndex = this._playbackContexts.indexOf( playback );
            if ( playbackIndex >= 0 ) {
                playback.destroy();
                this._playbackContexts.splice( playbackIndex, 1 );
                playback = undefined;
            }
        }

        /**
         * Handles a single fade iteration for a specific playback context.
         * @param playbackContext The context whose fade should be handled.
         * @param dt The delta time passed since the previous step.
         */
        private handleFadeStep( playbackContext: WebAudioPlaybackContext, dt: number ): void {
            const fadeContext = playbackContext.fadeContext;
            if ( fadeContext === undefined ) {
                return;
            }

            // The first frame is skipped to ensure all values can be updated before the fade begins.
            if ( !fadeContext.hasSkippedFrame ) {
                fadeContext.hasSkippedFrame = true;
                return;
            }

            // Indicates if the fade should be finalized in this step.
            let fadeFinishing: boolean = false;

            // Check if fade is ending and adjust dt so that we dont go over vol changes if the end is eclipsed.
            if ( fadeContext.currentTime >= fadeContext.duration ) {
                fadeFinishing = true;
                dt -= fadeContext.currentTime - fadeContext.duration;
            }

            // Check if volume has reached its target value.
            if ( fadeContext.fromVolume < fadeContext.toVolume && playbackContext.volume >= fadeContext.toVolume ) {
                fadeFinishing = true;
                dt = 0;
            } else if ( fadeContext.toVolume < fadeContext.fromVolume && playbackContext.volume <= fadeContext.toVolume ) {
                fadeFinishing = true;
                dt = 0;
            }

            fadeContext.currentTime += dt;

            // Calculate the new volume for this time step.
            const totalVolumeDifference: number = fadeContext.toVolume - fadeContext.fromVolume;
            const sineInterp = Math.sin( ( Math.PI / 2 * ( fadeContext.currentTime / fadeContext.duration ) ) );
            const newVol: number = fadeContext.fromVolume + ( sineInterp * totalVolumeDifference );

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
         * @param clipName Optional. The name of the clip to return contexts for.
         * @returns All playback contexts that represent a playback instance of the specified clip. Returns all playbacks if no clip is specified.
         */
        private playbacksForClip( clipName?: string ): WebAudioPlaybackContext[] {
            // If the clip name happens to be undefined, we'll just return all clips. Useful because the clip name arg is optional in some methods.
            if ( clipName === undefined ) {
                return this._playbackContexts;
            } else {
                return this._playbackContexts.filter( ( playback ) => {
                    return playback.clip.name === clipName;
                } );
            }
        }
    }

}