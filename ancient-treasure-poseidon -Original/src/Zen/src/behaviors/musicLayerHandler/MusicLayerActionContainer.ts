module Zen {
    /**
     * Creates and Holds all the needed AudioActions for controling the music layers. this[clipName] should be a set of audio actions that control the clip
     * based on the needed types listed in MusicLayerActionTypes
     */
    export class MusicLayerActionContainer {
        [clipName: string]: {
            [musicLayerActionType in MusicLayerActionTypes]: AudioAction;
        };

        // This should truly not change since it is baked into console controls.
        private static readonly DEFUALT_MUSIC_CATEGORY: string = "backgroundMusic";

        /**
         * Shortcut for generating the clips needed to populate an instance of this object
         * This method sets up all actions for a single clip
         * @param clipName The name of the audio clip that is to be played
         * @param fadeInDuration How long the clip should take to fade from muted to full volume
         * @param fadeOutDuration How long the clip should take to fade from current volume to muted when cutting out
         */
        public static generateNewClipToContainer( clipName: string, fadeInDuration: number, fadeOutDuration: number ):
            { [musicLayerActionType in MusicLayerActionTypes]: AudioAction } {
            let insert: any = {};
            insert[MusicLayerActionTypes.START] = new AudioAction( clipName + ":musicLayer:START", {
                category: MusicLayerActionContainer.DEFUALT_MUSIC_CATEGORY,
                volume: 0,
                clip: clipName,
                action: AudioActionType.PLAY,
                loop: true,
                requiredPlayStatus: AudioPlayCondition.ONLY_IF_NOT_PLAYING,
                stopOnEnd: false
            } );

            insert[MusicLayerActionTypes.FADE_IN] = new AudioAction( clipName + ":musicLayer:FADE_IN", {
                category: MusicLayerActionContainer.DEFUALT_MUSIC_CATEGORY,
                volume: AudioSystem.defaultClipVolume,
                clip: clipName,
                action: AudioActionType.FADE,
                loop: true,
                duration: fadeInDuration,
                requiredPlayStatus: AudioPlayCondition.ONLY_IF_PLAYING,
                stopOnEnd: false
            } );

            insert[MusicLayerActionTypes.FADE_OUT] = new AudioAction( clipName + ":musicLayer:FADE_OUT", {
                category: MusicLayerActionContainer.DEFUALT_MUSIC_CATEGORY,
                volume: 0.0,
                clip: clipName,
                action: AudioActionType.FADE,
                loop: true,
                duration: fadeOutDuration,
                requiredPlayStatus: AudioPlayCondition.ONLY_IF_PLAYING,
                stopOnEnd: false
            } );

            return insert;
        }
    }

    /**
     * Defines the types of audio actions needed to control the layers
     */
    export enum MusicLayerActionTypes {
        /**
         * Starting clips that plays the layer muted for syncing
         */
        START,

        /**
         * Brings in the layer
         */
        FADE_IN,

        /**
         * Fades out the layer
         */
        FADE_OUT
    }
}