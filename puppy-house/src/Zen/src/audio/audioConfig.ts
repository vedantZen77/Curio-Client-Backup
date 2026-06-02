/// <reference path="audioAction.ts" />
/// <reference path="audioSpriteInfo.ts" />

module Zen {

    /**
     * Represents the layout of the main audio config. When the config is parsed, the audio system will populate an instance of this audio config object
     * to be used as for the data storage of all config values.
     */
    export class AudioConfig {

        /**
         * A list of all the valid actions and associated data.
         */
        public readonly actions: Dictionary<AudioAction>;

        /**
         * A collection of [[AudioSpriteInfo]]'s that defined the [[AudioClip]] points for each asset. Key is the property name provided via config. 
         * Usually this is the asset name minus extension.
         */
        public readonly spriteMap: Dictionary<AudioSpriteInfo>;

        /**
         * Grab bags contain a bunch of different clips which are meant to be chosen from randomly. Each grab bag has a name (the key), and the values
         * in the string array that it's mapped to are the names of audio clips.
         */
        public readonly grabBags: Dictionary<string[]>;

        /**
         * The preferred audio codec to use for general sound effects.
         * This is NOT defined in the config, but rather determined by the audio system based on browser compatibility.
         */
        public preferredAudioCodec: string;

        /**
         * Sets up a new config object acting as a container for audio settings that were loaded from the main audio config.
         * @param actions An array of the actions that will be used in conjunction with the audio.
         * @param spriteMap key/value object that contains [[AudioSpriteInfo]] about each.
         * @param grabBags Indexed lists of audio action names which can be chosen from randomly by the [[AudioSystem]].
         */
        public constructor( actions: Dictionary<AudioAction>, spriteMap: Dictionary<AudioSpriteInfo>, grabBags: Dictionary<string[]> ) {
            this.actions = actions;
            this.spriteMap = spriteMap;
            this.grabBags = grabBags;
        }
    }
}