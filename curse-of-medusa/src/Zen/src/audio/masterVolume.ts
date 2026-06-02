module Zen {

    /**
     * A handler which controls the master volume and emitting messages for volume changes for both APIs.
     * It detects via the [[AudioSystem]] which audio API is in use and sets up/returns volume values accordingly.
     */
    export class MasterVolume {

        /**
         * The signal for when the global mute state is changed.
         */
        public static muteChangeSignal: BaseSignal;

        private static _masterGain: GainNode;
        private static _globalVolume: number;

        /**
         * Stands up the master volume singleton instance and sets the master volume.
         * @param startingVolume The initial master volume. This can always be changed with the volume setter.
         */
        public static initialize( startingVolume: number ) {
            MasterVolume._masterGain = AudioSystem.context.createGain();
            MasterVolume._masterGain.gain.value = startingVolume;
            MasterVolume._masterGain.connect( AudioSystem.context.destination );

            MasterVolume.volume = MasterVolume._globalVolume = startingVolume;
            MessagePublisher.subscribe( AudioSystem.MESSAGES.CategoryMuteChange, MasterVolume.onCategoryMuteChange );
            MasterVolume.muteChangeSignal = new BaseSignal();
        }

        /**
         * The gain node which audio processing should run through when using Web Audio.
         * @returns The master gain node, or undefined if the Web Audio API is not being used.
         */
        public static get gain(): GainNode {
            return MasterVolume._masterGain;
        }

        /**
         * Gets the volume from the appropriate source based on the current audio API.
         * @returns The current master volume.
         */
        public static get volume(): number {
            return MasterVolume._masterGain.gain.value;
        }

        /**
         * Sets the volume for the appropriate source based on the current audio API.
         * @param targetVolume The new master volume. This is clamped between 0 and 1 after being passed in.
         */
        public static set volume( targetVolume: number ) {

            // Clamp volume between 0 and 1.
            const newVolume = NumberUtilities.clamp( targetVolume, 0, 1 );

            // Set the new volume appropriately.
            try {
                MasterVolume._masterGain.gain.value = newVolume;
            } catch ( err ) {
                if ( MasterVolume._masterGain && MasterVolume._masterGain.gain && MasterVolume._masterGain.gain.setValueAtTime ) {
                    MasterVolume._masterGain.gain.setValueAtTime( newVolume, AudioSystem.context.currentTime );
                }
            }
        }

        /**
         * Sets whether or not a specific category is muted. Silently fails if the category wasn't registered.
         * @param category The category whose mute state should be set.
         * @param muteState True if the category should now be muted, false otherwise.
         */
        public static setCategoryMute( category: string, muteState: boolean ): void {
            if ( AudioSystem.categories[category] === undefined ||
                AudioSystem.categories[category].isMuted === muteState ) {
                return;
            }
            AudioSystem.categories[category].isMuted = muteState;
        }

        /**
         * Returns whether or not the specified audio category is currently muted.
         * @param category The category whose mute state should be retrieved.
         * @returns True if the specified category is muted.
         */
        public static isCategoryMuted( category: string ): boolean {
            if ( AudioSystem.categories[category] !== undefined ) {
                return AudioSystem.categories[category].isMuted;
            } else {
                return false;
            }
        }

        /**
         * Sets the global audio mute state.
         * @param muted Whether or not audio should be muted globally.
         */
        public static setMute( muted: boolean ): void {
            if ( muted ) {
                MasterVolume.volume = 0;
            } else {
                MasterVolume.volume = MasterVolume._globalVolume;
            }
            MasterVolume.muteChangeSignal.emit( muted );
        }

        /**
         * Handles the changing of a category's mute state.
         * @param message The message containing category mute state info.
         */
        private static onCategoryMuteChange( message: IMessage ): boolean {
            MasterVolume.setCategoryMute( message.parcel.category, message.parcel.mute );
            return true;
        }
    }
}