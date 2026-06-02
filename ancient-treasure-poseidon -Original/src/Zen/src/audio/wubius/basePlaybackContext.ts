/// <reference path="wubiusFadeContext.ts" />

module Zen {

    /**
     * Represents a single instance of audio playback. Stores some basic state data to wrap the playing on a clip.
     * Each play/fade request to an audio source component will create a playback context which is stored until the
     * sound stops and each source can have up to its configured maxConcurrentSounds playback contexts active.
     */
    export abstract class BasePlaybackContext extends BaseSubscribable {

        /**
         * Indicator that the playback context is currently muted.
         */
        protected _muted: boolean;

        /**
         * The clip this playback context is playing.
         */
        public clip: AudioClip;

        /**
         * The category that this playback context is playing to.
         */
        public category: string;

        /**
         * The fade which this playback context is experiencing. May be undefined if it is not a faded sound.
         */
        public fadeContext: Wubius.WubiusFadeContext;

        /**
         * Sets up basic subscriptions that all playback contexts need.
         */
        public constructor( clip: AudioClip, category: string ) {
            super();
            this.clip = clip;
            this.category = category;
        }

        /**
         * Cleans up the playback context.
         */
        public destroy(): void {
            super.destroy();
            this.disconnect();
        }

        /**
         * The volume that the playback context is playing at.
         */
        public abstract get volume(): number;

        /**
         * Modifies the volume to a new value.
         * @param value The new value to change the volume to. Operations may be performed on it after being passed.
         */
        public abstract set volume( value: number );

        /**
         * Whether or not the playback context is muted.
         */
        public get isMuted(): boolean {
            return this._muted;
        }

        /**
         * Modifies the mute state of the context.
         * @param muteState True if the playback context should now be muted.
         */
        public set isMuted( muteState: boolean ) {
            if ( muteState !== this._muted ) {
                this._muted = muteState;
                this.handleMuteChange( this._muted );
            }
        }

        /**
         * Cleans up the audio source's connections to the audio system.
         */
        public abstract disconnect(): void;

        /**
         * Performs some basic setup which must be done after construction is complete.
         */
        protected setup(): void {

            // Set the mute state immediately based on our audio category.
            this.isMuted = MasterVolume.isCategoryMuted( this.category );

            // Listen for global pause messages to pause the playback's audio.
            // Some context types may not need to implement this (e.g. web audio just pauses the context).
            this.subscribe( AudioSystem.MESSAGES.GlobalPauseChange, this.onGlobalPauseChange.bind( this ) );
        }

        /**
         * Handles changing to the new the mute state. This is different based on the audio API being used.
         * @param newMuteState The mute state to change to.
         */
        protected abstract handleMuteChange( newMuteState: boolean ): void;

        /**
         * Handles global pausing of the game audio.
         * @param isGloballyPaused True if audio is now paused globally, false otherwise.
         * @param timePassed The amount of time that has passed since the last pause state change.
         */
        protected abstract handleGlobalPause( isGloballyPaused: boolean, timePassed: number ): void;

        /**
         * Handles global pausing of the game audio.
         * @param message The message containing data about the new global pause state.
         */
        private onGlobalPauseChange( message: IMessage ): boolean {
            this.handleGlobalPause( message.parcel.paused, message.parcel.timePassed );
            return true;
        }
    }
}