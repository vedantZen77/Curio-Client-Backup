module Zen {

    /**
     * Represents an animated sprite.
     */
    export interface IAnimatedSprite extends IDisplayObject, IAdapterObject {

        /**
         * the animation speed of this animated sprite.
         */
        animationSpeed: number;

        /**
         * Indicates whether this animated sprite loops.
         */
        loop: boolean;

        /**
         * The current frame of this animated sprite.
         */
        currentFrame: number;

        /**
         * Indicates whether or not this animated sprite is playing.
         */
        playing: boolean;

        /**
         * The frame ids of this animated sprite.
         */
        frameIds: string[];

        /**
         * A callback function invoked when this animated sprite finishes playing
         */
        onComplete: ( mc: IAnimatedSpriteComponent ) => void;

        /**
         * Plays this animated sprite.
         */
        play(): void;

        /**
         * Stops this animated sprite.
         */
        stop(): void;

        /**
         * Stops this animated sprite and goes to a specific frame.
         * @param frame Frame at which this animated sprite should stop.
         */
        gotoAndStop( frame: number ): void;

        /**
         * Goes to a specific frame and begins playing the AnimatedSprite.
         * @param frame Frame index to start at.
         */
        gotoAndPlay( frame: number ): void;
    }
}