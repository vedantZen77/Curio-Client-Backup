/// <reference path="basePlaybackContext.ts" />

module Zen.Wubius {

    /**
     * Represents an instance of audio playback for the web audio API. Each play/fade request creates a playback 
     * context, and each core can have up to maxConcurrentSounds playback contexts active.
     */
    export class WebAudioPlaybackContext extends BasePlaybackContext {

        /**
         * The source node containing this playback context's buffer.
         */
        public sourceNode: AudioBufferSourceNode;

        /**
         * The gain node controlling this playback context's volume.
         */
        public gainNode: GainNode;

        /**
         * This playback's timeline position within its asset.
         */
        public currentTime: number;

        /**
         * Whether or not this playback context is currently playing.
         */
        public isPlaying: boolean;

        /**
         * The volume this playback context was at before it was muted. Restored when unmuted.
         */
        public unmutedVolume: number;

        /**
         * True if this playback context should loop.
         */
        public readonly loop: boolean;

        /**
         * Creates a new playback context, creating source/gain nodes (or using provided ones) and connecting them appropriately.
         * @param clip The clip that this play context is playing.
         * @param category The category that this audio context should play in.
         * @param volume The volume that this play context should play at. Not stored, but passed immediately to the gain node.
         * @param loop Optional. True if this playback context should loop. Default false.
         */
        public constructor( clip: AudioClip, category: string, volume: number, loop: boolean = false ) {
            super( clip, category );

            this.volume = this.unmutedVolume = volume;
            this.loop = loop;
            this.currentTime = this.clip.start;
            this.isPlaying = false;

            this.gainNode = AudioSystem.context.createGain();
            this.gainNode.connect( MasterVolume.gain );
            this.gainNode.gain.value = volume;

            this.setupAudioNodes();
        }

        /**
         * Cleans up node connections and release refs.
         */
        public destroy(): void {
            super.destroy();
            this.gainNode = undefined;
            this.sourceNode = undefined;
            this.fadeContext = undefined;
            this.clip = undefined;
        }

        /**
         * Sets up a new source node with the context's properties.
         */
        public setupAudioNodes(): void {
            this.sourceNode = AudioSystem.context.createBufferSource();

            this.sourceNode.loop = this.loop;
            this.sourceNode.loopStart = this.clip.start;
            this.sourceNode.loopEnd = this.clip.end;

            this.sourceNode.buffer = AudioSystem.getAssetByClip( this.clip.name ) as AudioBuffer;
            this.sourceNode.connect( this.gainNode );

            super.setup();
        }

        /**
         * Gets the volume directly from the gain node.
         */
        public get volume(): number {
            if ( this.isMuted ) {
                return this.unmutedVolume;
            } else {
                return this.gainNode.gain.value;
            }
        }

        /**
         * Sets the gain node's volume in a way that's safe cross-browser and supports mute state.
         */
        public set volume( newVolume: number ) {

            // If we're currently muted, we just set the stored unmuted volume instead.
            if ( this.isMuted ) {
                this.unmutedVolume = newVolume;

                // This is required for now because of difference in Firefox and Chrome. Chrome will eventually 
                // deprecate the value setter but FF does not use setValueAtTime method right.
                // Try the old way then fall back to the new way if needed.
            } else {
                if ( this.gainNode && this.gainNode.gain ) {
                    try {
                        this.gainNode.gain.value = newVolume;
                    } catch ( err ) {
                        if ( this.gainNode.gain.setValueAtTime ) {
                            this.gainNode.gain.setValueAtTime( newVolume, AudioSystem.context.currentTime );
                        }
                    }
                }
            }
        }

        /**
         * Disconnects the audio control nodes from the central audio node.
         */
        public disconnect(): void {
            this.gainNode.disconnect();
            this.sourceNode.disconnect();
        }

        /**
         * Handles the mute state change for this playback context.
         * @param newMuteState True if this playback context should now be muted.
         */
        protected handleMuteChange( newMuteState: boolean ) {
            if ( newMuteState ) {
                this.unmutedVolume = this.gainNode.gain.value;
                this.gainNode.gain.value = 0;
            } else {
                this.gainNode.gain.value = this.unmutedVolume;
            }
        }

        /**
         * Handler for global pause state changes. Unneeded because web audio pauses via the main audio context.
         * @param newGlobalPauseState The new global pause state.
         */
        protected handleGlobalPause( newGlobalPauseState: boolean ) {
        }
    }
}