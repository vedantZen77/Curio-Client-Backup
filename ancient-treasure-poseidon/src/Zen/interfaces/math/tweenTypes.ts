module Zen {

    /**
     * The control values that describe bezier easing control points.
     * They represent the normalized control points of a cubic Bezier
     * curve. start point is (0,0) and end point (1,1) the control
     * points are then described by an array of type [ P1x, P1y, P2x, P2y]
     * where P1 and P2 are the control points for the curve. Or a string
     * representing a predefined array of control values: "ease", "easeIn",
     * "easeOut", "easeInOut"
     */
    export type BezierControls = [number, number, number, number] | string;

    /**
     * The target value of a tween can be registered as either a string or a number, where a string is interpreted as relative to the current value while
     * a number is absolute. We just use a simple type for this instead of writing Dictionary<number | string> a million times.
     */
    export type TweenValue = number | string;

    /** Represents the field->value mapping that can be used as the to or from targets in a tween. */
    export type TweenTargets = Dictionary<TweenValue>;
}