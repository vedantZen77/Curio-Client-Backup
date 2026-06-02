module Zen {

    /**
     * A generic interface for animated components.
     */
    export interface IAnimationComponent extends IComponent {

        /**
         * Finds the named animation or animation sequence and plays it.
         * Searches first for an animation, then for a sequence.
         * @param animationId The name of the animation or sequence to find and play
         * @param loop Whether the animation should loop
         * @param skin The skin to apply
         * @param track The track on which to play
         * @param trackTime The time within the animation to start it from
         */
        findAndPlay( animationId: string, loop?: boolean, skin?: string, track?: number, trackTime?: number ): void;

        /**
         * Returns true if the animation named in the value of animationName exists in the underlying spine object
         * @param animationName The name of the animation to search for
         */
        hasAnimation( animationName: string ): boolean;

        /**
         * Plays the sequence of the given name as a queue of animations to be played one after the other with possible interspersed actions.
         * @param name The name of the animation sequence. If not passed, this will use the saved nextAnimationSequenceId.
         */
        playAnimationSequence( name?: string ): void;

        /**
         * Adds a callback function to the array of those called on animation sequence complete
         * @param callback The function to be called
         */
        addOnSequenceCompleteCallback( callback: Function ): void;

        /**
         * Adds a callback function to the array of those called on animation complete
         * @param callback The function to be called
         * @param trackIndex The animation track to listem for completion on. Leave this blank to listen for the first completion on any track.
         */
        addOnCompleteCallback( callback: Function, trackIndex?: number ): void;

        /**
         * Plays whatever is the next animation or sequence queued.
         */
        playNext(): void;

        /**
         * Adds the correct callback type base on which animation type is being used.
         * @param callback The function to be called.
         * @param trackIndex (Optional) The track index to listen for the completion on. Not used for sequence completion.
         */
        addContextualCompletionCallback( callback: Function, trackIndex?: number ): void;
    }
}