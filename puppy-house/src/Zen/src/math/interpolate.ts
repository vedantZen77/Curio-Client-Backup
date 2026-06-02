/// <reference path="../../../../node_modules/bezier-easing/src/index.d.ts" />

module Zen {

    /**
     * A class that holds the static interpolation functions
     */
    export class Interpolate {

        /**
         * Interpolates along a bounce-like sinusoidal curve
         */
        public static readonly BOUNCE: string = "BOUNCE";

        /**
         * Eases in based on a cubic curve
         */
        public static readonly EASE_IN: string = "EASE_IN";

        /**
         * Eases in based on a quadratic curve
         */
        public static readonly EASE_IN_QUADRATIC: string = "EASE_IN_QUADRATIC";

        /**
         * Eases in based on a quartic curve
         */
        public static readonly EASE_IN_QUARTIC: string = "EASE_IN_QUARTIC";

        /**
         * Eases in based on a quintic curve
         */
        public static readonly EASE_IN_QUINTIC: string = "EASE_IN_QUINTIC";

        /**
         * Eases in based on an exponential function
         */
        public static readonly EASE_IN_EXPONENTIAL: string = "EASE_IN_EXPONENTIAL";

        /**
         * Eases in based on a circular function
         */
        public static readonly EASE_IN_CIRCULAR: string = "EASE_IN_CIRCULAR";

        /**
         * An ease in function that pulls back first
         */
        public static readonly EASE_IN_BACK: string = "EASE_IN_BACK";

        /**
         * An ease in function based on an elastic
         */
        public static readonly EASE_IN_ELASTIC: string = "EASE_IN_ELASTIC";

        /**
         * Eases in based on a bounce function
         */
        public static readonly EASE_IN_BOUNCE: string = "EASE_IN_BOUNCE";

        /**
         * Eases out based a cubic curve
         */
        public static readonly EASE_OUT: string = "EASE_OUT";

        /**
         * Eases out based on a quadratic curve
         */
        public static readonly EASE_OUT_QUADRATIC: string = "EASE_OUT_QUADRATIC";

        /**
         * Eases out based on a quartic curve
         */
        public static readonly EASE_OUT_QUARTIC: string = "EASE_OUT_QUARTIC";

        /**
         * Eases out based on a quintic curve
         */
        public static readonly EASE_OUT_QUINTIC: string = "EASE_OUT_QUINTIC";

        /**
         * Eases out based on an exponential function
         */
        public static readonly EASE_OUT_EXPONENTIAL: string = "EASE_OUT_EXPONENTIAL";

        /**
         * Eases out based on a circular function
         */
        public static readonly EASE_OUT_CIRCULAR: string = "EASE_OUT_CIRCULAR";

        /**
         * An ease out function that pulls back at the end
         */
        public static readonly EASE_OUT_BACK: string = "EASE_OUT_BACK";

        /**
         * An ease out function based on an elastic
         */
        public static readonly EASE_OUT_ELASTIC: string = "EASE_OUT_ELASTIC";

        /**
         * Eases out based on a bounce function
         */
        public static readonly EASE_OUT_BOUNCE: string = "EASE_OUT_BOUNCE";

        /**
         * Eases in and out based on a cubic polynomial
         */
        public static readonly EASE_IN_OUT: string = "EASE_IN_OUT";

        /**
         * Eases in and out based on a quadratic polynomial
         */
        public static readonly EASE_IN_OUT_QUADRATIC: string = "EASE_IN_OUT_QUADRATIC";

        /**
         * Eases in and out based on a quartic polynomial
         */
        public static readonly EASE_IN_OUT_QUARTIC: string = "EASE_IN_OUT_QUARTIC";

        /**
         * Eases in and out based on a quintic polynomial
         */
        public static readonly EASE_IN_OUT_QUINTIC: string = "EASE_IN_OUT_QUINTIC";

        /**
         * Eases in and out based on an exponential function
         */
        public static readonly EASE_IN_OUT_EXPONENTIAL: string = "EASE_IN_OUT_EXPONENTIAL";

        /**
         * Eases in and out based on a circular function
         */
        public static readonly EASE_IN_OUT_CIRCULAR: string = "EASE_IN_OUT_CIRCULAR";

        /**
         * An ease in and out function that pulls back on each end
         */
        public static readonly EASE_IN_OUT_BACK: string = "EASE_IN_OUT_BACK";

        /**
         * An ease in and out function based on an elastic
         */
        public static readonly EASE_IN_OUT_ELASTIC: string = "EASE_IN_OUT_ELASTIC";

        /**
         * Eases in and out based on a bounce function
         */
        public static readonly EASE_IN_OUT_BOUNCE: string = "EASE_IN_OUT_BOUNCE";

        /**
         * Interpolates linearly
         */
        public static readonly LINEAR: string = "LINEAR";

        /**
         * Interpolates along a cosine wave
         */
        public static readonly COSINE: string = "COSINE";

        /**
         * Interpolates along a sine wave
         */
        public static readonly SINE: string = "SINE";

        /**
         * Eases in and out along a cosine wave
         */
        public static readonly EASE_IN_OUT_SINE: string = "EASE_IN_OUT_SINE";

        /**
         * Interpolates along a sine wave with friction applied
         */
        public static readonly SINE_FRICTION: string = "SINE_FRICTION";

        /**
         * Interpolates along a spring function
         */
        public static readonly SPRING: string = "SPRING";

        /**
         * Cubic bezier easing. Uses a set of 4 control numbers
         * representing  the 2 control points on a cubic bezier
         * graph.
         */
        public static readonly BEZIER: string = "BEZIER";

        /**
         * A map of the interpolation functions.
         */
        // This is a mapping of functions, so it can be used like a pseudo-class. Hence the way it is named.
        // tslint:disable-next-line: variable-name naming-convention
        public static InterpolateMap: Dictionary<Function> = {
            BEZIER: Interpolate.bezier,
            BOUNCE: Interpolate.bounce,
            COSINE: Interpolate.cosine,
            EASE_IN: Interpolate.easeIn,
            EASE_IN_BACK: Interpolate.easeInBack,
            EASE_IN_BOUNCE: Interpolate.easeInBounce,
            EASE_IN_CIRCULAR: Interpolate.easeInCircular,
            EASE_IN_ELASTIC: Interpolate.easeInElastic,
            EASE_IN_EXPONENTIAL: Interpolate.easeInExponential,
            EASE_IN_OUT: Interpolate.easeInOut,
            EASE_IN_OUT_BACK: Interpolate.easeInOutBack,
            EASE_IN_OUT_BOUNCE: Interpolate.easeInOutBounce,
            EASE_IN_OUT_CIRCULAR: Interpolate.easeInOutCircular,
            EASE_IN_OUT_ELASTIC: Interpolate.easeInOutElastic,
            EASE_IN_OUT_EXPONENTIAL: Interpolate.easeInOutExponential,
            EASE_IN_OUT_QUADRATIC: Interpolate.easeInOutQuadratic,
            EASE_IN_OUT_QUARTIC: Interpolate.easeInOutQuartic,
            EASE_IN_OUT_QUINTIC: Interpolate.easeInOutQuintic,
            EASE_IN_OUT_SINE: Interpolate.easeInOutSine,
            EASE_IN_QUADRATIC: Interpolate.easeInQuadratic,
            EASE_IN_QUARTIC: Interpolate.easeInQuartic,
            EASE_IN_QUINTIC: Interpolate.easeInQuintic,
            EASE_OUT: Interpolate.easeOut,
            EASE_OUT_BACK: Interpolate.easeOutBack,
            EASE_OUT_BOUNCE: Interpolate.easeOutBounce,
            EASE_OUT_CIRCULAR: Interpolate.easeOutCircular,
            EASE_OUT_ELASTIC: Interpolate.easeOutElastic,
            EASE_OUT_EXPONENTIAL: Interpolate.easeOutExponential,
            EASE_OUT_QUADRATIC: Interpolate.easeOutQuadratic,
            EASE_OUT_QUARTIC: Interpolate.easeOutQuartic,
            EASE_OUT_QUINTIC: Interpolate.easeOutQuintic,
            LINEAR: Interpolate.linear,
            SINE: Interpolate.sine,
            SINE_FRICTION: Interpolate.sineFriction,
            SPRING: Interpolate.spring
        };

        // Private constructor for singleton behavior
        private constructor() {
        }

        /**
         * Interpolates along a cubic bezier.  amplitude and period are ignored
         * in this function.
         * @param minimum The start value of the interpolation
         * @param maximum The end value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param px1 The x component of the first control point.
         * @param py1 The y component of the first control point.
         * @param px2 The x component of the second control point.
         * @param py2 The y component of the second control point.
         */
        public static bezier( minimum: number, maximum: number, x: number, px1: number, py1: number, px2: number, py2: number ): number {
            let easing = BezierEasing( px1, py1, px2, py2 );
            let value = minimum + easing( x ) * ( maximum - minimum );
            return value;
        }

        /**
         * Interpolates along a bounce-like sinusoidal curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static bounce( minimum: number, maximum: number, x: number ): number {
            let yo = Math.abs( Math.sin( x * 3 * Math.PI ) ) * ( 1 - x );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a cubic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeIn( minimum: number, maximum: number, x: number ): number {
            let yo = Math.pow( x, 3 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a quadratic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInQuadratic( minimum: number, maximum: number, x: number ): number {
            let yo = Math.pow( x, 2 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a quartic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInQuartic( minimum: number, maximum: number, x: number ): number {
            let yo = Math.pow( x, 4 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a quintic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInQuintic( minimum: number, maximum: number, x: number ): number {
            let yo = Math.pow( x, 5 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on an exponential function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInExponential( minimum: number, maximum: number, x: number ): number {
            let yo = ( x === 0 ) ? x : Math.pow( 2, 10 * ( x - 1 ) );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a circular function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInCircular( minimum: number, maximum: number, x: number ): number {
            let yo = -( Math.sqrt( 1 - x * x ) - 1 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease in function that pulls back first
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amount the easing function pulls back
         */
        public static easeInBack( minimum: number, maximum: number, x: number, amplitude: number ): number {
            let yo = x * x * ( ( amplitude + 1 ) * x - amplitude );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease in function based on an elastic
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInElastic( minimum: number, maximum: number, x: number ): number {
            let yo = -Math.pow( 2, 10 * ( x - 1 ) ) * Math.sin( ( x - 1 - 0.3 / 4 ) * ( 2 * Math.PI ) / 0.3 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in based on a bounce function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInBounce( minimum: number, maximum: number, x: number ): number {
            return maximum - Interpolate.easeOutBounce( 0, maximum - minimum, 1 - x );
        }

        /**
         * Eases out based a cubic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOut( minimum: number, maximum: number, x: number ): number {
            let yo = -Math.pow( ( 1 - x ), 3 ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on a quadratic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutQuadratic( minimum: number, maximum: number, x: number ): number {
            let yo = -Math.pow( ( 1 - x ), 2 ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on a quartic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutQuartic( minimum: number, maximum: number, x: number ): number {
            let yo = -Math.pow( ( 1 - x ), 4 ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on a quintic curve
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutQuintic( minimum: number, maximum: number, x: number ): number {
            let yo = -Math.pow( ( 1 - x ), 5 ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on an exponential function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutExponential( minimum: number, maximum: number, x: number ): number {
            let yo = ( x === 1 ) ? x : ( -Math.pow( 2, -10 * x ) + 1 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on a circular function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutCircular( minimum: number, maximum: number, x: number ): number {
            let yo = Math.sqrt( 1 - ( x - 1 ) * ( x - 1 ) );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease out function that pulls back at the end
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amount the easing function pulls back
         */
        public static easeOutBack( minimum: number, maximum: number, x: number, amplitude: number ): number {
            let yo = ( ( x - 1 ) * ( x - 1 ) * ( ( amplitude + 1 ) * ( x - 1 ) + amplitude ) ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease out function based on an elastic
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutElastic( minimum: number, maximum: number, x: number ): number {
            let yo = Math.pow( 2, -10 * x ) * Math.sin( ( x - 0.3 / 4 ) * ( 2 * Math.PI ) / 0.3 ) + 1;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases out based on a bounce function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeOutBounce( minimum: number, maximum: number, x: number ): number {
            let yo: number;
            if ( x < ( 1 / 2.75 ) ) {
                yo = 7.5625 * x * x;
            } else if ( x < ( 2 / 2.75 ) ) {
                yo = 7.5625 * ( x - ( 1.5 / 2.75 ) ) * ( x - ( 1.5 / 2.75 ) ) + 0.75;
            } else if ( x < ( 2.5 / 2.75 ) ) {
                yo = 7.5625 * ( x - ( 2.25 / 2.75 ) ) * ( x - ( 2.25 / 2.75 ) ) + 0.9375;
            } else {
                yo = 7.5625 * ( x - ( 2.625 / 2.75 ) ) * ( x - ( 2.625 / 2.75 ) ) + 0.984375;
            }
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a cubic polynomial
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOut( minimum: number, maximum: number, x: number ): number {
            let yo = ( x < 0.5 ) ? ( 4 * x * x * x ) : ( ( x - 1 ) * ( 2 * x - 2 ) * ( 2 * x - 2 ) + 1 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a quadratic polynomial
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutQuadratic( minimum: number, maximum: number, x: number ): number {
            let yo = ( x < 0.5 ) ? 2 * x * x : -1 + ( 4 - 2 * x ) * x;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a quartic polynomial
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutQuartic( minimum: number, maximum: number, x: number ): number {
            let yo = ( x < 0.5 ) ? 8 * x * x * x * x : 1 - 8 * ( --x ) * x * x * x;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a quintic polynomial
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutQuintic( minimum: number, maximum: number, x: number ): number {
            let yo = ( x < 0.5 ) ? 16 * x * x * x * x * x : 1 + 16 * ( --x ) * x * x * x * x;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on an exponential function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutExponential( minimum: number, maximum: number, x: number ): number {
            let yo: number;
            if ( x === 0 ) {
                return minimum;
            }
            if ( x === 1 ) {
                return maximum;
            }
            x *= 2;
            if ( x < 1 ) {
                yo = Math.pow( 2, 10 * ( x - 1 ) ) / 2;
            } else {
                yo = ( -Math.pow( 2, -10 * ( x - 1 ) ) + 2 ) / 2;
            }
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a circular function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutCircular( minimum: number, maximum: number, x: number ): number {
            let yo: number;
            x *= 2;
            if ( x < 1 ) {
                yo = -( Math.sqrt( 1 - x * x ) - 1 ) / 2;
            } else {
                yo = ( Math.sqrt( 1 - ( x - 2 ) * ( x - 2 ) ) + 1 ) / 2;
            }
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease in and out function that pulls back on each end
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amount the easing function pulls back
         */
        public static easeInOutBack( minimum: number, maximum: number, x: number, amplitude: number ): number {
            let yo: number;
            x *= 2;
            if ( x < 1 ) {
                yo = ( x * x * ( ( ( amplitude * 1.525 ) + 1 ) * x - ( amplitude * 1.525 ) ) ) / 2;
            } else {
                yo = ( ( x - 2 ) * ( x - 2 ) * ( ( ( amplitude * 1.525 ) + 1 ) * ( x - 2 ) + ( amplitude * 1.525 ) ) + 2 ) / 2;
            }
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * An ease in and out function based on an elastic
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutElastic( minimum: number, maximum: number, x: number ): number {
            let yo: number;
            if ( x < 0.5 ) {
                yo = -0.5 * Math.pow( 2, 10 * ( x - 1 ) ) * Math.sin( ( x - 1 - 0.3 / 4 ) * ( 2 * Math.PI ) / 0.3 );
            } else {
                yo = 0.5 * Math.pow( 2, -10 * ( x - 1 ) ) * Math.sin( ( x - 1 - 0.3 / 4 ) * ( 2 * Math.PI ) / 0.3 );
            }
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out based on a bounce function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutBounce( minimum: number, maximum: number, x: number ): number {
            if ( x < 0.5 ) {
                return Interpolate.easeInBounce( 0, maximum - minimum, x * 2 ) * 0.5 + minimum;
            } else {
                return Interpolate.easeOutBounce( 0, maximum - minimum, x * 2 - 1 ) * 0.5 + ( maximum - minimum ) * 0.5 + minimum;
            }
        }

        /**
         * Interpolates linearly
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static linear( minimum: number, maximum: number, x: number ): number {
            return ( 1 - x ) * minimum + x * maximum;
        }

        /**
         * Interpolates along a cosine wave
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amplitude of the periodic part of the interpolation
         * @param period the period of the periodic part of the interpolation
         */
        public static cosine( minimum: number, maximum: number, x: number, amplitude: number, period: number ): number {
            let yo = amplitude * Math.cos( ( 2 * Math.PI * x ) / period );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Interpolates along a sine wave
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amplitude of the periodic part of the interpolation
         * @param period the period of the periodic part of the interpolation
         */
        public static sine( minimum: number, maximum: number, x: number, amplitude: number, period: number ): number {
            let yo = amplitude * Math.sin( ( 2 * Math.PI * x ) / period );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Eases in and out along a cosine wave
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         */
        public static easeInOutSine( minimum: number, maximum: number, x: number ): number {
            let yo = -( Math.cos( Math.PI * x ) - 1 ) / 2;
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Interpolates along a sine wave with friction applied
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amplitude of the periodic part of the interpolation
         * @param period the period of the periodic part of the interpolation
         */
        public static sineFriction( minimum: number, maximum: number, x: number, amplitude: number, period: number ): number {
            let yo = ( amplitude * ( 1.0 - x ) ) * Math.sin( ( 2 * Math.PI * x ) / period );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Interpolates along a spring function
         * @param minimum the minimum value of the interpolation
         * @param maximum the maximum value of the interpolation
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param amplitude the amplitude of the periodic part of the interpolation
         * @param period the period of the periodic part of the interpolation
         */
        public static spring( minimum: number, maximum: number, x: number, amplitude: number, period: number ): number {
            let yo = Math.pow( Math.E, ( -amplitude * ( x + period ) * period * 10.0 ) )
                * Math.cos( period * 100.0 * ( x + period ) * period * 10.0 );
            return ( 1 - yo ) * minimum + yo * maximum;
        }

        /**
         * Generic call to apply interpolation with any given function.
         * @param functionName The name of the interpolation function to use.
         * @param minimum The minimum value of the function.
         * @param maximum The maximum value of the function.
         * @param x The x position at which to calculate the function, between 0 and 1.
         * @param args Additional arguments for more complex functions.
         */
        public static applyInterpolation( functionName: string, minimum: number, maximum: number, x: number, ...args: any[] ): number {

            // Get the interpolation function.
            let interpolator: Function = this.InterpolateMap[functionName];
            if ( !Utilities.exists( interpolator ) ) {
                zenDiagnostics.error( "Interpolation function " + functionName + " not found." );
                return undefined;
            }

            return interpolator( minimum, maximum, x, ...args );
        }

        /**
         * Calculates the average value of the interpolation function.
         * @param functionName The name of the interpolation function to use.
         * @param minimum The minimum value of the function.
         * @param maximum The maximum value of the function.
         * @param xMinimum The minimum x position at which to start the average. Defaults to 0.
         * @param xMaximum The maximum x position at which to end the average. Defaults to 1.
         * @param samples The number of samples to take for the average. 
         * Higher values are more accurate, but more costly to calculate. Defaults to the minimum of 2.
         * @param args Additional arguments for more complex functions.
         */
        public static calculateMeanValue( functionName: string, minimum: number, maximum: number, xMinimum: number = 0, xMaximum: number = 1,
            samples: number = 2, ...args: any[] ): number {

            // Setup variables for calculation.
            let mean: number = 0;
            let sample: number;
            let currentX: number = xMinimum;
            // Use one less than the sample size, as the first value is tMinimum.
            let step: number = ( xMaximum - xMinimum ) / ( samples - 1 );

            // Iterate through and take the specified number of samples from the function.
            for ( let index = 0; index < samples; index++ ) {
                // If the function returns undefined, something went wrong, so abort.
                sample = this.applyInterpolation( functionName, minimum, maximum, currentX, ...args );
                if ( sample === undefined ) {
                    zenDiagnostics.error( "Interpolator " + functionName + " did not return a valid value." );
                    return undefined;
                }
                mean += sample;
                currentX += step;
            }

            // Return the average.
            return mean / samples;
        }
    }
}