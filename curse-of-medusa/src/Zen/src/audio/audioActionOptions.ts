module Zen {

    /**
     * Represents the various optional fields an audio action can be configured with. These generally are optional 
     * because they are based on the audio action type (e.g. play vs. fade).
     */
    export interface IAudioActionOptions {

        /**
         * The volume the clip should play at. Used only by play actions.
         */
        volume: number;

        /**
         * The volume the clip should start at. Used only by fade actions.
         */
        fromVolume?: number;

        /**
         * The volume the clip should end at. Used only by fade actions.
         */
        toVolume: number;

        /**
         * The delay before the action should be executed. Usable by any action.
         */
        delay: number;

        /**
         * How long the clip should play for in a play action or how long a fade should take in a fade action.
         */
        duration: number;

        /**
         * Whether the clip should loop. Valid for play actions or for fade actions IF the clip wasn't already playing.
         * This is because fade actions will also start playing the clip if there wasn't a playing instance.
         */
        loop: boolean;

        /**
         * Whether the clip should play automatically once loaded if its asset wasn't already loaded when the action 
         * was executed. Only for play and fade actions.
         */
        autoPlayOnLoad: boolean;

        /**
         * Whether the clip should be stop when the fade ends. Only used for fade actions (duh).
         */
        stopOnEnd: boolean;

        /**
         * The percent chance for this action to be executed, normalized from 0 to 1.
         */
        chance: number;

        /**
         * Determines the states under which this action should be executed.
         */
        requiredPlayStatus: AudioPlayCondition;
    }
}