module Zen {
    /**
     * The available types of entries within an ISpineAnimationSequence
     */
    export enum SequenceEntryType {

        /**
         * A Spine animation
         */
        ANIMATION = "animation",

        /**
         * A delay timer
         */
        TIMER = "timer",

        /**
         * A tween animation
         */
        TWEEN = "tween",

        /**
         * Posts the specified message
         */
        MESSAGE_POST = "message_post",

        /**
         * Waits listening for the specified messages
         */
        MESSAGE_LISTEN = "message_listen",

        /**
         * Sets properties of the animator
         */
        SET_PROPERTIES = "set_properties",

        /**
         * Clears the queued sequence entries on the specified track.
         */
        CLEAR_SEQUENCE = "clearSequence",

        /**
         * Clears the specified track
         */
        CLEAR = "clear",

        /**
         * Clears all animation tracks
         */
        CLEAR_ALL = "clear_all",

        /**
         * Fully resets the animator to setup pose and clears all trakcs
         */
        RESET = "reset",

        /**
         * Resets the animator's skeleton to its setup pose without clearing tracks
         */
        RESET_POSE = "reset_pose"
    }

    /**
     * The configuration for one entry within an ISpineAnimationSequence
     */
    export interface ISpineSequenceEntryConfig {
        /**
         * The type of entry this config represents
         */
        type: SequenceEntryType;

        /**
         * The track on which this entry will run.  If this is a string, it will have complex string
         * replacement performed on it, and then it will be parsed to an integer.  Failure to parse
         * the string to an integer will result in an error being thrown.
         */
        trackIndex: number | string;

        /**
         * The name of the animation to play (animation entry only)
         */
        animationName?: string;

        /**
         * Whether this animation should loop Default: false (animation entry only)
         */
        loop?: boolean;

        /**
         * The skin to apply when playing this animation (animation entry only)
         */
        skin?: string;

        /**
         * The track to wait for before continuing to this entry
         * Will default to waiting for trackIndex
         */
        waitForTrack?: number;

        /**
         * The messages to send on start of this entry
         */
        // tslint:disable-next-line: array-type
        messagesOnStart?: Array<string | MessagePackage>;

        /**
         * The messages to send on completion of this entry
         */
        // tslint:disable-next-line: array-type
        messagesOnCompletion?: Array<string | MessagePackage>;

        /**
         * The duration of the timer (timer/tween entry only)
         */
        duration?: number;

        /**
         * The messages to listen for or post (message post/listen entry only)
         */
        // tslint:disable-next-line: array-type
        messages?: Array<string | MessagePackage>;

        /**
         * Whether the animator should be made visible (set visibility entry only)
         */
        isVisible?: boolean;

        /**
         * The properties that should be set (set properties entry only)
         */
        properties?: any;

        /**
         * The object of parameters to tween to. Should be an object literal with tween-supported fields.
         */
        tweenTo?: Dictionary<any>;

        /**
         * Whether or not the conditions should be ignored to play the animation sequence (animation entry only)
         */
        ignoreConditionals: boolean;
    }
}