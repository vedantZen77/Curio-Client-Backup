module Zen {

    /**
     * The actions that a tween can be triggered to perform.
     */
    export enum TweenTriggerAction {

        /** Starts playing the tween from the beginning of its timeline. */
        START = "start",

        /** Starts playing the tween from the end of its timeline. */
        REVERSE = "reverse",

        /** Skips the tween to its end. */
        SKIP = "skip",

        /** Resets the tween to beginning. */
        RESET = "reset",

        /** (ONLY if it the tween is currently active) Seeks to the end of the tween. */
        INTERRUPT_SEEK_END = "interruptSeekEnd",

        /** Hard stops the tween when triggered, destroying it. */
        DESTROY = "destroy",

        /** Let's the tween finish its current loop and then stops it from continuing to loop. */
        STOP_LOOPING = "stopLoop",

        /** Pauses the tween at its current position. */
        INTERRUPT = "interrupt"
    }
}