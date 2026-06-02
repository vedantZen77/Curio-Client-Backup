module Zen {

    /**
     * Represents a video clip which gets rendered to the screen.
     */
    export interface IVideoClip extends IDisplayObject {

        /**
         * Sets the callback to be executed when this video clip completes playback.
         * @param value The callback to be executed when this video clip completes playback.
         */
        onComplete( value: () => void ): void;

        /**
         * Begins playback of this video clip.
         */
        play(): void;

        /**
         * Stops playback of this video clip.
         */
        stop(): void;

        /**
         * Performs update routines on this video clip.
         * @param dt The delta time in milliseconds since the last frame.
         */
        update( dt: number ): void;

        /**
         * Retrieves the underlying HTML video source element for this video clip.
         */
        getHTMLVideoElement(): HTMLVideoElement;
    }
}