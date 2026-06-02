module Zen {

    /**
     * Configuration for the messages subscribed to by the ShakeBehavior.
     */
    export interface IShakeBehaviorMessagesSubscribeConfig {

        /**
         * The messages that start the shake behavior.
         */
        start: string[];

        /**
         * The messages that interrupt the shake behavior.
         */
        interrupt: string[];
    }

    /**
     * Configuration for the messages posted by the ShakeBehavior.
     */
    export interface IShakeBehaviorMessagesPostConfig {

        /**
         * The messages posted when the amplitude multiplier reaches 0 and the shake
         * turns off.  This can occur after a configured time, or after an interrupt.
         * If the shake is not active when an interrupt is received, the complete messages
         * will not be posted.
         */
        complete: string[];
    }

    /**
     * Configuration for the messages subscribed to and posted by the ShakeBehavior.
     */
    export interface IShakeBehaviorMessagesConfig {

        /**
         * Configuration for the messages subscribed to by the ShakeBehavior.
         */
        subscribe: IShakeBehaviorMessagesSubscribeConfig;

        /**
         * Configuration for the messages posted by the ShakeBehavior.
         */
        post: IShakeBehaviorMessagesPostConfig;
    }

    /**
     * A time and a multiplier.  An array of these are configured to control ramping
     * (up or down) the amplitude as the shake starts or stops.  The ampltiude
     * multiplier is linearly interpolated between key frames.
     */
    export interface IShakeBehaviorAmplitudeMultiplierKeyFrameConfig {

        /**
         * The elapsed time since the start of the shake.
         */
        elapsedTime: number;

        /**
         * The multiplier to apply to the amplitude when setting the position of the
         * component.
         */
        amplitudeMultiplier: number;
    }

    /**
     * Represents the configuration for a shake behavior.
     */
    export class ShakeBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * (Optional) The messages subscribed to and posted by the behavior.
         */
        public messages: IShakeBehaviorMessagesConfig;

        /**
         * (Optional) An array of key frames for controlling a ramp up/down of the
         * amplitude of the shake.  If omitted, the multiplier will be 1, and the shake
         * will last until an explicit interrupt.  If configured, and the last key frame
         * has an amplitude of 0, the shake will stop when the time is reached and the
         * "complete" message will be sent.
         */
        public amplitudeMultiplierKeyFrames: IShakeBehaviorAmplitudeMultiplierKeyFrameConfig[];

        /**
         * (Required) The max amplitude of the shake, in pixels.  X, Y, and Z can be configured
         * separately.
         */
        public maxAmplitude: Vector3;

        /**
         * (Optional) The minimum fractional amount of the total range of the shake that consecutive
         * random positions can be located.  X, Y, and Z can be configured separately.  If this value
         * is 0, it is possible that the next random position could be located in exactly the same
         * place.  If this value is 1, the position will always alternate from max positive to max
         * negative.  Typical values will be somewhere in between.  If not configured, (0, 0, 0) will
         * be used.
         */
        public minDeltaRatio: Vector3;

        /**
         * (Optional) The maximum fractional amount of the total range of the shake that consecutive
         * random positions can be located.  X, Y, and Z can be configured separately.  If this value
         * is 0, the shake will not be observable, because the points will not be allowed to be any
         * distance from each other.  If this value is 1, the next position could be anywhere within
         * the allowed amplitude, from max negative to max positive.  If not configured, (1, 1, 1) will
         * be used.  All components must be greater than or equal to the corresponding components of
         * minDeltaRatio.
         */
        public maxDeltaRatio: Vector3;

        /**
         * (Required) The number of times per second that a new random position is chosen to move
         * towards.  For example, if this is a quarter of the frame rate, the shake will move in
         * the same direction for 4 frames, then choose another position to move towards for 4
         * frames.
         */
        public frequency: number;

        /**
         * (Optional) If an interrupt message is received, this is the duration of the ramp down
         * from the current amplitude multiplier (which could be an interpolation between two
         * configured amplitude multiplier key frames) to zero.  If not configured, 0 will be
         * used (instant stop).
         */
        public stopDurationAfterInterrupt: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration ): void {
            super.populateFromJson( jsonConfiguration );

            this.messages = jsonConfiguration.messages;
            this.amplitudeMultiplierKeyFrames = jsonConfiguration.amplitudeMultiplierKeyFrames;

            if ( Utilities.exists( this.amplitudeMultiplierKeyFrames ) ) {
                if ( this.amplitudeMultiplierKeyFrames.length === 0 ) {
                    this.amplitudeMultiplierKeyFrames = undefined;
                } else {
                    for ( let index = 0; index < this.amplitudeMultiplierKeyFrames.length; ++index ) {
                        if ( index === 0 ) {
                            assert( this.amplitudeMultiplierKeyFrames[index].elapsedTime === 0.0,
                                "Elapsed time of first keyframe should be zero" );
                        } else {
                            assert( this.amplitudeMultiplierKeyFrames[index].elapsedTime > this.amplitudeMultiplierKeyFrames[index - 1].elapsedTime,
                                "Elapsed time of keyframes should strictly increase" );
                        }
                    }
                }
            }

            if ( Utilities.exists( jsonConfiguration.maxAmplitude ) ) {
                this.maxAmplitude = Vector3.fromJson( jsonConfiguration.maxAmplitude );
            } else {
                throw new Zen.MissingConfigFieldError( this, "shake", "maxAmplitude" );
            }

            if ( Utilities.exists( jsonConfiguration.minDeltaRatio ) ) {
                this.minDeltaRatio = Vector3.fromJson( jsonConfiguration.minDeltaRatio );
            } else {
                this.minDeltaRatio = new Vector3( 0.0, 0.0, 0.0 );
            }

            if ( Utilities.exists( jsonConfiguration.maxDeltaRatio ) ) {
                this.maxDeltaRatio = Vector3.fromJson( jsonConfiguration.maxDeltaRatio );
            } else {
                this.maxDeltaRatio = new Vector3( 1.0, 1.0, 1.0 );
            }

            assert( this.minDeltaRatio.x <= this.maxDeltaRatio.x, "maxDeltaRatio.x must be greater than or equal to minDeltaRatio.x" );
            assert( this.minDeltaRatio.y <= this.maxDeltaRatio.y, "maxDeltaRatio.y must be greater than or equal to minDeltaRatio.y" );
            assert( this.minDeltaRatio.z <= this.maxDeltaRatio.z, "maxDeltaRatio.z must be greater than or equal to minDeltaRatio.z" );

            if ( Utilities.exists( jsonConfiguration.frequency ) ) {
                this.frequency = jsonConfiguration.frequency;
            } else {
                throw new Zen.MissingConfigFieldError( this, "shake", "frequency" );
            }

            this.stopDurationAfterInterrupt = jsonConfiguration.stopDurationAfterInterrupt ?? 0.0;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( ShakeBehaviorConfig, ShakeBehavior, "shake" ) );
}