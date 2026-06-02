/// <reference path="../../src/audio/audioClip.ts" />
/// <reference path="IAudioController.ts" />

module Zen {

    /**
     * An audio core directly interacts with an audio API (i.e. HTML5 audio tags or the Web Audio API)
     * to play audio, the lowest level of the audio request pipeline which actually fulfills requests.
     * 
     * An audio core class which implements this interface should be created for each audio API that
     * will be used by the engine. Which core is used is determined by the adapter, which is determined
     * by [[AudioSystem]] based on the device capabilities.
     */
    export interface IAudioCore extends IAudioController {

        /**
         * Plays the given clip according to the provided params.
         * @param clip The clip information about the sound to fade
         * @param category The category the clip should be played in.
         * @param loop True if this clip should loop automatically. Defaults to false.
         * @param volume The volume as a scalar from 0 to 1.
         * @returns True if the clip was played successfully.
         */
        play( clip: AudioClip, category: string, loop: boolean, volume: number ): boolean;

        /**
         * Fades the given clip over the provided volumes and duration. If no instances of the clip are playing, the core will begin playing one, then fade it.
         * @param clip The clip information about the clip to fade.
         * @param category The category the faded clip should be played in.
         * @param fromVolume The volume the clip should be at the beginning of the fade. This is most often 0 for fade-ins and 1 for fade-outs.
         * @param toVolume The volume the fade should end at. This is most often 1 for fade-ins and 0 for fade-outs.
         * @param duration The duration over which the fade should occur.
         * @param loop Whether this fade should loop. On each loop, the clip will again start at fromVolume and fade back down to toVolume.
         * @param stopOnFadeEnd Optional. Whether the clip should automatically stop playing when toVolume is reached (instead of continuing at toVolume).
         * @returns True if the clip was faded successfully.
         */
        fade( clip: AudioClip, category: string, fromVolume: number, toVolume: number, duration: number, loop: boolean, stopOnFadeEnd?: boolean ): boolean;

        /**
         * Standard update loop. Mainly used for updating fades.
         * @param dt The delta time since the last update call.
         */
        update( dt: number ): void;
    }
}
