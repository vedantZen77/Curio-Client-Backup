module Zen {

    /**
     * Represents all of the options a tween can have.
     */
    export interface ITweenOptions {

        /** 
         * The amplitude for functions such as sine or cosine. 
         */
        amplitude?: number;

        /**
         * If true, the tween will start off paused. 
         */
        autoRun?: boolean;

        /**
         * The control points of the bezier curve along which the tween should occur.
         */
        bezierControls?: BezierControls;

        /**
         * When true, the tween will (before completing) play in reverse back to its starting values after it would normally complete.
         */
        bounce?: boolean;

        /**
         * How long in seconds the tween should wait before tweening values once it's actually running.
         */
        delay?: number;

        /**
         * The easing function which should be used to interpolate the target values.
         */
        ease?: Function;

        /**
         * Allows for an initial seek position that will be used when the tween is restarted.  Useful if wanting
         * to start in the middle (0.5) of a looping tween.  Input should be between 0 and 1, but will be clamped.
         * Default is 0.
         */
        initialSeekPosition?: number;

        /**
         * When true, the tween will play again from the beginning once complete.
         */
        loop?: boolean;

        /**
         * How long in seconds the tween should wait before beginning to tween again after each loop.
         */
        loopDelay?: number;

        /**
         * The maximum number of times the tween should loop before completing.
         */
        maximumLoops?: number;

        /**
         * The messages that should be sent when the tween starts.
         */
        messagesOnStart?: Zen.IMessagePackage[];

        /**
         * The messages that should be sent when the tween completes.
         */
        messagesOnComplete?: Zen.IMessagePackage[];

        /**
         * The messages that should be sent when the tween bounces.
         */
        messagesOnBounce?: Zen.IMessagePackage[];

        /**
         * The messages that should be sent when the tween loops.
         */
        messagesOnLoop?: Zen.IMessagePackage[];

        /**
         * The function to call when the tween starts.
         */
        onStart?: Function;

        /**
         * The parameters to pass to the onStart function.
         */
        onStartParams?: any[];

        /**
         * The function to call when the tween updates.
         */
        onUpdate?: Function;

        /**
         * The parameters to pass to the onUpdate function.
         */
        onUpdateParams?: any[];

        /**
         * The function to call when the tween fully completes all loops and when it's destroyed.
         */
        onComplete?: Function;

        /**
         * The parameters to pass to the onComplete function.
         */
        onCompleteParams?: any[];

        /**
         * The function to call when the tween bounces. Will not be called if 'bounce' isn't true.
         */
        onBounce?: Function;

        /**
         * The parameters to pass to the onBounce function.
         */
        onBounceParams?: any[];

        /**
         * The function to call when the tween loops. Will not be called if 'loop' isn't true.
         */
        onLoop?: Function;

        /**
         * The parameters to pass to the onLoop function.
         */
        onLoopParams?: any[];

        /**
         * Whether the tween should start off paused.
         */
        paused?: boolean;

        /**
         * The period to use for functions which require one, like sines and cosines.
         */
        period?: number;

        /**
         * If true, the tween will not automatically destroy itself upon completing.
         */
        persist?: boolean;

        /**
         * A multiplier on the speed at which the tween should progress.
         */
        timeScale?: number;
    }
}