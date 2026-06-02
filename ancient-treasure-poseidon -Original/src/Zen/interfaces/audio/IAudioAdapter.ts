/// <reference path="IAudioController.ts" />

module Zen {

    /**
     * An audio adapter acts as the middle man between an audio source's "API" and the core which
     * interacts directly with the audio playing engine (i.e. HTML5 audio tags or the Web Audio API).
     * 
     * For each audio API to be used, a class should be made which implements this interface and
     * performs any middleman operations that are required before audio processing requests are passed
     * down to an audio core.
     */
    export interface IAudioAdapter extends IAudioController {

        /**
         * Plays the given sound by name. This method's implementation will likely vary the most, ranging anywhere from just passing event
         * data down to a lower level audio controller to the actual audio playing via direct API interactions.
         * @param clipName The name of the sound to be played. Low level controllers retrieve the raw sound data by name from the audio store.
         * @param category The category the clip should be played in.
         * @param loop Whether the clip should play on a loop.
         * @param volume Optional. The volume to play the audio at, overriding any potential event-based volume setting. Should default to 1.
         * @returns True if the sound was successfully played.
         */
        play( clipName: string, category: string, loop: boolean, volume?: number ): boolean;

        /**
         * Fades the given clip over the provided volumes and duration.
         * @param clipName The name of the sound to be played. Low level controllers retrieve the raw sound data by name from the audio store.
         * @param category The category the faded clip should be played in.
         * @param fromVolume The volume the sound should be at the beginning of the fade. This is most often 0 for fade-ins and 1 for fade-outs.
         * @param toVolume The volume the fade should end at. This is most often 1 for fade-ins and 0 for fade-outs.
         * @param duration The duration over which the fade should occur.
         * @param loop Whether this fade should loop. On each loop, the sound will again start at fromVolume and fade back down to toVolume.
         * @param stopOnFadeEnd Optional. Whether the sound should automatically stop playing when toVolume is reached (instead of continuing at toVolume).
         * @returns True if the sound was successfully played.
         */
        fade( clipName: string, category: string, fromVolume: number, toVolume: number, duration: number, loop: boolean, stopOnFadeEnd?: boolean ): boolean;

        /**
         * Performs update operations and calls update on the core.
         * @param dt The delta time since the last update call.
         */
        update( dt: number ): void;
    }
}