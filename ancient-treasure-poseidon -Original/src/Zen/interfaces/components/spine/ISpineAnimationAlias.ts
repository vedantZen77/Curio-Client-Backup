module Zen {

    /**
     * Associates animations to messages and/or a bag of animations to one name.
     */
    export interface ISpineAnimationAlias {

        /**
         * The alias that can be called through findAndPlay to play the associated animation
         * This and/or playMessages must be set.
         */
        aliasName: string;

        /**
         * The name of the animation to play. If multiple are set, one will randomly be chosen from the bag.
         * This can also be a dictionary, in which case an "animationKey" must be provided when playing an animation.
         */
        animationName: string | string[] | Dictionary<string | string[]>;

        /**
         * Whether or not you can play the same animation from the `animationAliases` array twice in a row. Defaults to FALSE.
         */
        allowRepeats?: boolean;

        /**
         * Keeps track of the last animation played. Used to not allow the repetition of the same animation
         * from the `animationName` array, if allowRepeats is set to FALSE.
         */
        lastAnimationPlayed: string;

        /**
         * The track to play the animation on. If not set, track 0 will be used.
         */
        trackIndex?: number;

        /**
         * The name of the skin to apply. If multiple are set, one will randomly be chosen from the bag.
         */
        skinName?: string | string[];

        /**
         * Whether the animation from this alias should loop
         */
        loop?: boolean;

        /**
         * The messages that will cause this animation to play.
         * This and/or alias must be set.
         */
        playMessages?: string[];

        /**
         * The conditions that must pass for the alias to play.
         */
        playConditions: IConditional;

        /**
         * Whether or not complex parsing should be run against this spine alias before it runs.
         * 
         * The context of the token replacement will be the parcel of the last play message which the spine animation component received.
         * In most cases, that will be the parcel of the message which triggered the animation alias to play.
         */
        doComplexParsing?: boolean;
    }
}