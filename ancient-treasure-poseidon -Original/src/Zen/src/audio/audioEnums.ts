module Zen {

    /**
     * Defines the actions which can be performed on audio via an audio action.
     */
    export enum AudioActionType {

        /** Begins playback of the action's clip. */
        PLAY = "play",

        /** Stops playback of the action's clip. */
        STOP = "stop",

        /** Pauses playback of the action's clip. */
        PAUSE = "pause",

        /** Resumes playback of paused instances of the action's clip. */
        RESUME = "resume",

        /** Fades the clip between two volumes. */
        FADE = "fade",
    }

    /**
     * Types used in the default action names that are made for each clip.
     * Using "{clipName}:{DefaultClipActionType}" will refer to an default audio action for that clip
     */
    export enum DefaultClipActionType {

        /**
         * Play the clip with default params
         */
        PLAY = "play",

        /**
         * Stop all instances of the clip
         */
        STOP = "stop",

        /**
         * Play the clip as a loop
         */
        PLAY_LOOP = "playLoop"
    }

    /**
     * Defines different states under which audio actions will be executed.
     */
    export enum AudioPlayCondition {

        /**
         * Default for audio actions, indicating it always executes.
         */
        ALWAYS = "always",

        /**
         * The action should only be executed if its clip is already playing from the executing audio source.
         */
        ONLY_IF_PLAYING = "playing",

        /**
         * The action should only be executed if its clip is NOT already playing from the executing audio source.
         */
        ONLY_IF_NOT_PLAYING = "notPlaying",
    }
}