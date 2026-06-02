/// <reference path="audioClip.ts" />

module Zen {

    /**
     * Represents an audio sprite: a collection of separate audio clips which are stored in one file. This acts as a data structure
     * for those clips, so one sprite essentially represents how one audio file containing multiple sounds is broken up.
     */
    export class AudioSpriteInfo {

        /**
         * A simple, identifiable, and globally unique name for this sprite (cannot be the same name as any other sprite).
         */
        public readonly name: string;

        /**
         * The file name of the source audio file that this sprite represents. Does not include file extension.
         */
        public readonly source: string;

        /**
         * All of the audio clips that make up this sprite. Each clip has timing values which indicate the portion of the file it represents.
         */
        public readonly clips: Dictionary<AudioClip>;

        /**
         * Stands up a new audio sprite. Name and Source are required.
         * Clips can be assigned at creation or left blank and the system will make a default sprite using the whole asset once loaded.
         * @param name A simple, identifiable, and unique name that this audio sprite can be referenced by.
         * @param source The path to the source file represented by this audio sprite.
         * @param clips Optional. The clips making up this sprite. If not provided, the system will try to
         *              automatically make a single clip containg the entire file duration.
         */
        public constructor( name: string, source: string, clips?: Dictionary<AudioClip> ) {
            this.name = name;
            this.source = source;

            if ( clips !== undefined ) {
                this.clips = clips;
            } else {
                this.clips = {};

                // Generate a default clip if none were provided
                const asset = AudioSystem.getAssetBySource( source ) as AudioBufferType;
                if ( asset !== undefined ) {
                    const newClip = new AudioClip( this.name + "Full", 0, asset.duration );
                    this.clips[newClip.name] = newClip;
                }
            }
        }
    }
}
