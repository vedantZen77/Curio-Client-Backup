module Zen {

    /**
     * An audio controller implements common audio controlling functionality. These controls are akin to those you'd expect to find
     * on a standard audio player but represented as functions or properties. Each audio controller is associated with a specific audio
     * asset but supports playing that same sound repeatedly and simultaneously. The actual storage and direct manipulation of web audio
     * players is not represented here as not everything acting as an audio controller interacts with the 
     * 
     * A class implementing this interface can potentially exist at different levels of the engine's audio play pipeline, be it a higher
     * level class which simply passes values down or does adaptations, or the lowest level core which interacts directly with an audio API.
     */
    export interface IAudioController extends IDestroyable {

        /**
         * The max number of sounds this core can play at once.
         */
        maxConcurrentSounds: number;

        /**
         * Gets the volume of all playing instances of the specified clip, or the Controller's master volume if no name is inputed.
         * @param clipName The name of the clip to get the volume or
         * @returns The volume of each instance of the clip between 0 and 1. Returns [0] if no instances of the clip are playing.
         */
        getVolume( clipName?: string ): number[];

        /**
         * Set the volumes of sound(s) playing from this controller. 
         * @param volume The new volume at which sounds should be played.
         * @param clipName Optional. The name of the sound whose volume should be changed. If a sound name isn't 
         * provided, then it changes the volume of ALL sounds
         * playing from this controller as opposed to affecting any specific sound player.
         */
        setVolume( volume: number, clipName?: string ): void;

        /**
         * Returns the current timeline positions of all instances of the specified clip playing from this controller.
         * @param clipName The clip name to get playback times for. If no clip name is provided, all playback times are returned.
         * @returns The playback times for all running instances of the specified clip.
         */
        getPlaybackTime( clipName?: string ): number[];

        /**
         * Sets the current playback time for instances of a playing clip.
         * @param clipName The clip to set playback time for.
         * @param time The desired time in seconds.
         */
        setPlaybackTime( clipName: string, time: number ): void;

        /**
         * Gives the option to query which sounds are playing from the audio controller. 
         * @param clipName Optional. The clip name whose playback state should be retrieved. If a sound name isn't provided, it returns true
         * if ANY sound is playing from this audio controller.
         * @returns True if the sound with the given name is currently playing, false otherwise.
         */
        isPlaying( clipName?: string ): boolean;

        /**
         * Sets the muted boolean value of all clips playing in the given category. This will generally be called as the result of a
         * message subscription (i.e. as a subscription to global or category-specific mute events).
         * @param category The category whose mute state is being set.
         * @param mute The muted value of the provided category (true if it will be muted).
         */
        setCategoryMute( category: string, mute: boolean ): void;

        /**
         * Forcibly stops playback of the sound with the given name.
         * @param soundName The name of the sound to be stopped.
         */
        stop( clipName: string ): void;

        /**
         * Forcibly stops playback of ALL sound instances being played from this controller.
         */
        stopAll(): void;

        /**
         * Pauses playback of the sound with the given name while retaining its playback position.
         * @param clipName The name of the sound to be paused.
         */
        pause( clipName: string ): void;

        /**
         * Resumes a previously paused sound, causing it to continue from the playback position at which it was paused.
         * @param soundName The name of the sound to be resumed.
         */
        resume( clipName: string ): void;
    }
}