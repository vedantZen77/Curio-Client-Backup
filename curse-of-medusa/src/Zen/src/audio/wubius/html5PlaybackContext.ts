/// <reference path="basePlaybackContext.ts" />

module Zen.Wubius {

    /**
     * Represents an instance of audio playback. Each play/fade request creates a playback context, and each core can 
     * have up to maxConcurrentSounds playback contexts active.
     */
    export class HTML5PlaybackContext extends BasePlaybackContext implements ISignalListener {

        private _core: WubiusHTML5Core;

        /**
         * Represents the current pause state.
         */
        private _paused: boolean;

        /**
         * HTML5 audio needs to store volume state separately so it can update to reflect global volume changes.
         * This is automatic in the web audio API because it's hooked into the master gain node.
         */
        private _volume: number;

        /**
         * The source audio tag containing this playback context's audio.
         */
        public audioTag: HTMLAudioElement;

        /**
         * Creates a new playback context, creating an audio tag (or using a provided one) and setting it up appropriately.
         * @param clip The clip that this play context is playing.
         * @param category The category that this playback context is playing to.
         * @param loop Whether or not playback should loop for this clip.
         * @param volume The volume that this play context should play at. Not stored, but passed immediately to the audio tag.
         * @param audioTag The audio tag which this context should use for playing.
         */
        public constructor( clip: AudioClip, category: string, volume: number, loop: boolean, audioTag: HTMLAudioElement, core: WubiusHTML5Core ) {
            super( clip, category );
            this._core = core;

            // Create the new audio tag for this context from the source of the master one
            const baseAudioTag = AudioSystem.getAssetByClip( clip.name ) as HTMLAudioElement;
            this.audioTag = audioTag;
            this.audioTag.src = baseAudioTag.src;
            this.audioTag.className = clip.name;

            // Store copies of params then set up the audio tag
            this.volume = volume;
            this.audioTag.loop = loop;

            // If the cloned node hasn't loaded its metadata yet, we need to subscribe to its metadata load and set the 
            // currentTime in there. We get an error if we try to set currentTime before the metadata loads.
            if ( this.audioTag.readyState > 0 ) {
                this.audioTag.currentTime = clip.start;

                // Start off paused if we're starting while global audio is paused.
                if ( AudioSystem.isPaused ) {
                    this.audioTag.pause();
                }
            } else {
                this.audioTag.oncanplay = this.onCanPlay.bind( this, this.audioTag, clip );
            }

            this.audioTag.ontimeupdate = this.onAudioTimeUpdate.bind( this );
            this.setup();
        }

        /**
         * Gets the volume directly from the audio tag.
         */
        public get volume(): number {
            return this._volume;
        }

        /**
         * Sets the audio tag's volume directly, safely clamping it between 0 and 1.
         */
        public set volume( newVolume: number ) {
            this._volume = newVolume;
            this.audioTag.volume = NumberUtilities.clamp( this._volume * MasterVolume.volume, 0.0, 1.0 );
        }

        /**
         * Gets whether or not the audio tag is paused.
         */
        public get paused(): boolean {
            return this._paused;
        }

        /**
         * Updates the internal pause value playback context while respecting the global pause setting.
         */
        public set paused( newValue: boolean ) {
            this._paused = newValue;
            if ( AudioSystem.isPaused || this._paused ) {
                this.audioTag.pause();
            } else {
                this.play();
            }
        }

        /**
         * Get whether or not this playback is complete, meaning its playback time has reached the end of the file or
         * has surpassed the end time of the clip.
         */
        public get isComplete(): boolean {
            if ( this.audioTag.currentTime >= this.clip.end ) {
                return true;

                // Account for clips configured to end past the duration of their file.
            } else if ( this.audioTag.currentTime >= this.audioTag.duration && this.clip.end >= this.audioTag.duration ) {
                return true;
            } else {
                return false;
            }
        }

        /**
         * Listens for master volume changes to modify the volume of the audio tag.
         */
        public setup(): void {
            super.setup();

            // Handle master volume change messages by setting the volume audio tag directly. Our internal volume
            // variable represents the volume regardless of the master volume, so it is unchanged.
            this.subscribe( AudioSystem.MESSAGES.MasterVolumeChange, this.onMasterVolumeChange.bind( this ) );
            MasterVolume.muteChangeSignal.registerListener( this, this.handleMuteChange.bind( this ) );
        }

        /**
         * Releases resources held by this playback context.
         */
        public disconnect(): void {
            this.audioTag.pause();
            this.audioTag.ontimeupdate = undefined;
            this.audioTag.onloadedmetadata = undefined;
            this.audioTag = undefined;
            this.clip = undefined;
            this.category = undefined;
            this.fadeContext = undefined;
            this._core = undefined;
            MasterVolume.muteChangeSignal.unregisterListener( this );
        }

        /**
         * Plays the audio tag while listening for errors in the returned promise and catching them.
         */
        public play(): void {
            const promise = this.audioTag.play();

            // If the play request returned a promise, catch potential errors instead of logging them. This
            // normally only happens if the tag was paused before the play async promise completed, which is
            // harmless.
            if ( promise !== undefined ) {
                promise.catch( ( error ) => { } );
            }
        }

        /**
         * Handles mute state changes on the playback context.
         * @param newMuteState The mute state to change the audio tag to.
         */
        protected handleMuteChange( newMuteState: boolean ): void {
            if ( this.audioTag !== undefined ) {
                if ( newMuteState === true ) {
                    this.audioTag.muted = true;
                } else {
                    this.audioTag.muted = MasterVolume.isCategoryMuted( this.category );
                }
            }
        }

        /**
         * The handler for when the global pause state is changed.
         * @param isGloballyPaused True if audio is now paused globally, false otherwise.
         * @param timePassed The amount of time that has passed since the last pause state change.
         */
        protected handleGlobalPause( isGloballyPaused: boolean, timePassed: number ): void {

            // If audio is being unpaused and this isn't a looping track, remove the playback if it would've finished.
            if ( !isGloballyPaused && !this.audioTag.loop && this.audioTag.currentTime + timePassed >= this.clip.end ) {
                this._core.removePlayback( this );
                return;
            }

            if ( isGloballyPaused && !this.audioTag.paused ) {
                this.audioTag.pause();
            } else if ( !this._paused && this.audioTag.paused ) {
                this.play();
            }
        }

        /**
         * Changes the playback context's volume in response to global volume changes.
         * @param message The message containing the data about the new global volume.
         * @returns True if the message was handled (in this case, always true).
         */
        private onMasterVolumeChange( message: IMessage ): boolean {

            // We can just reassign the volume variable to force it to update to reflect the new master volume.
            this.volume = this._volume;
            return true;
        }

        /**
         * Track timeline updates to help ensure tracks don't overshoot.
         */
        private onAudioTimeUpdate(): void {
            if ( this.isComplete ) {
                if ( this.audioTag.loop === true ) {
                    this.audioTag.currentTime = this.clip.start;
                } else {
                    this._core.removePlayback( this );
                }
            }
        }

        private onCanPlay( tag: HTMLAudioElement, clip: AudioClip ): void {
            if ( tag && clip ) {
                tag.currentTime = clip.start;

                // Start off paused if we're starting while global audio is paused.
                if ( AudioSystem.isPaused ) {
                    tag.pause();
                }
            }
        }
    }
}