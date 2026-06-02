module Zen {

    /**
     * A behavior that shakes the owning component.
     */
    export class ShakeBehavior extends Zen.BaseBehavior {

        // The position that the owner is moving away from.
        private _prevPosition: Vector3;

        // The position that the owner is moving towards.
        private _nextPosition: Vector3;

        // The elapsed time since the shake started.
        private _timeSinceShakeStart: number;

        // The elapsed time since the owner was at _prevPosition.  Note that the
        // owner typically is never exactly located at _prevPosition, since the
        // transition to a new position usually occurs within a frame tick.
        private _timeSincePrevPosition: number;

        // The key frames for the amplitude multiplier.
        private _amplitudeMultiplierKeyFrames: IShakeBehaviorAmplitudeMultiplierKeyFrameConfig[];

        /**
         * Casted behavior config.
         */
        protected _config: ShakeBehaviorConfig;

        /**
         * Creates a new shake behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ShakeBehaviorConfig ) {
            super( config );
            this._config = config;

            this.subscribeAll( this._config.messages?.subscribe?.start, this.onStart.bind( this ) );
            this.subscribeAll( this._config.messages?.subscribe?.interrupt, this.onInterrupt.bind( this ) );
        }

        /** Clones this behavior, standing it up with a fresh instance of it using the same configuration. */
        public clone(): Zen.IBehavior {
            return new ShakeBehavior( this._config as ShakeBehaviorConfig );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this.deactivateShake();
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( !this.isShakeActive() ) {
                return;
            }

            this._timeSinceShakeStart += dt;
            this._timeSincePrevPosition += dt;

            const timeBetweenPositions = 1.0 / this._config.frequency;

            // While past _nextPosition...
            // This needs to be a "while" in case the shake frequency is higher than the
            // update frequency.
            while ( this._timeSincePrevPosition >= timeBetweenPositions ) {

                // Generate a new position, and decrement the time, preserving
                // fractional frame times.
                this._prevPosition = this._nextPosition;
                this._nextPosition = this.getRandomPosition( this._prevPosition );
                this._timeSincePrevPosition -= timeBetweenPositions;
            }

            // Calculate the interpolated position.
            const positionIntervalRatio = this._timeSincePrevPosition / timeBetweenPositions;
            const currentPosition = new Vector3(
                Interpolate.linear( this._prevPosition.x, this._nextPosition.x, positionIntervalRatio ),
                Interpolate.linear( this._prevPosition.y, this._nextPosition.y, positionIntervalRatio ),
                Interpolate.linear( this._prevPosition.z, this._nextPosition.z, positionIntervalRatio )
            );

            // Set the position, applying the current amplitude multiplier
            const amplitudeMultiplier = this.getCurrentAmplitudeMultiplier();
            this.updateOwnerPosition(
                currentPosition.x * amplitudeMultiplier,
                currentPosition.y * amplitudeMultiplier,
                currentPosition.z * amplitudeMultiplier );

            // If past the last amplitude multiplier key frame, and the multiplier is 0, complete.
            if ( Utilities.exists( this._amplitudeMultiplierKeyFrames ) ) {
                const finalAmplitudeKeyFrame = this._amplitudeMultiplierKeyFrames[this._amplitudeMultiplierKeyFrames.length - 1];
                if ( this._timeSinceShakeStart >= finalAmplitudeKeyFrame.elapsedTime && finalAmplitudeKeyFrame.amplitudeMultiplier === 0.0 ) {
                    this.complete();
                }
            }
        }

        /**
         * Starts the shake behavior.
         * @param message The start message.  No parcel necessary.
         * @returns True, boolean required for message callbacks
         */
        public onStart( message: IMessage ): boolean {

            // These are cloned from the config because an interrupt will splice in and change them.
            this._amplitudeMultiplierKeyFrames = ArrayUtilities.clone( this._config.amplitudeMultiplierKeyFrames );

            this._timeSinceShakeStart = 0.0;
            this._timeSincePrevPosition = 0.0;
            this._prevPosition = this.getRandomPosition( undefined );
            this._nextPosition = this.getRandomPosition( this._prevPosition );

            return true;
        }

        /**
         * Interrupts the shake behavior.
         * @param message The interrupt message.  No parcel necessary.
         * @returns True, boolean required for message callbacks
         */
        public onInterrupt( message: IMessage ): boolean {

            // Early out if the behavior is not active
            if ( !this.isShakeActive() ) {
                return true;
            }

            // If the interrupt should be instantaneous, zero the position, and stop the shake
            if ( this._config.stopDurationAfterInterrupt === 0.0 ) {
                this.complete();
                return true;
            }

            // Store the current amplitude multiplier.  This will often be an interpolation between the
            // key frame just before the current time and the key frame just after the current time.
            const currentAmplitudeMultiplier = this.getCurrentAmplitudeMultiplier();

            // Clear the existing key frames (or create an empty array if none were configured)
            this._amplitudeMultiplierKeyFrames = [];

            // Add a key frame for the current time.
            this._amplitudeMultiplierKeyFrames.push( {
                elapsedTime: this._timeSinceShakeStart,
                amplitudeMultiplier: currentAmplitudeMultiplier
            } );

            // Add a key frame for the final time.
            this._amplitudeMultiplierKeyFrames.push( {
                elapsedTime: this._timeSinceShakeStart + this._config.stopDurationAfterInterrupt,
                amplitudeMultiplier: 0.0
            } );

            return true;
        }

        /**
         * Deactivates the shake, clearing all data.
         */
        private deactivateShake(): void {
            this._prevPosition = undefined;
            this._nextPosition = undefined;
            this._amplitudeMultiplierKeyFrames = undefined;
        }

        /**
         * Returns whether the shake is currently active.
         * @returns Whether the shake is currently active.
         */
        private isShakeActive(): boolean {
            return Utilities.exists( this._prevPosition );
        }

        /**
         * Updates the position of the owner.
         * @param x The x position.
         * @param y The y position.
         * @param z The z position.
         */
        private updateOwnerPosition( x: number, y: number, z: number ): void {
            const position = ( this.owner as BaseComponent ).transform.position;
            position.x = x;
            position.y = y;
            position.z = z;
        }

        /**
         * Completes the shake.
         */
        private complete(): void {
            this.updateOwnerPosition( 0.0, 0.0, 0.0 );
            this.deactivateShake();
            Zen.Message.postAllPriority( this._config.messages?.post?.complete );
        }

        /**
         * Generates a new random position.
         * @param previousPosition The previous position
         * @returns A new random position.
         */
        private getRandomPosition( previousPosition: Vector3 ): Vector3 {

            if ( !Utilities.exists( previousPosition ) ) {
                return Vector3.zero;
            }

            return new Vector3(
                this.getRandomPositionCoordinate( previousPosition.x, this._config.minDeltaRatio.x, this._config.maxDeltaRatio.x, this._config.maxAmplitude.x ),
                this.getRandomPositionCoordinate( previousPosition.y, this._config.minDeltaRatio.y, this._config.maxDeltaRatio.y, this._config.maxAmplitude.y ),
                this.getRandomPositionCoordinate( previousPosition.z, this._config.minDeltaRatio.z, this._config.maxDeltaRatio.z, this._config.maxAmplitude.z )
            );
        }

        /**
         * Generates a new random vector coordinate (x, y, or z).
         * @param previousPositionCoordinate The x, y, or z coordinate of the previous position
         * @param minDeltaRatio The x, y, or z coordinate of the behavior config's minDeltaRatio.
         * @param maxDeltaRatio The x, y, or z coordinate of the behavior config's maxDeltaRatio.
         * @param maxDeltaRatio The x, y, or z coordinate of the behavior config's maxAmplitude.
         * @returns A new random position coordinate.
         */
        private getRandomPositionCoordinate( previousPositionCoordinate: number, minDeltaRatio: number, maxDeltaRatio: number, maxAmplitude: number ): number {

            // The "lesser" range is the one below (subtracting from) the previous position coordinate.
            let lesserMin = previousPositionCoordinate - ( maxDeltaRatio * 2.0 * maxAmplitude );
            let lesserMax = previousPositionCoordinate - ( minDeltaRatio * 2.0 * maxAmplitude );

            // The "greater" range is the one above (adding to) the previous position coordinate.
            let greaterMin = previousPositionCoordinate + ( minDeltaRatio * 2.0 * maxAmplitude );
            let greaterMax = previousPositionCoordinate + ( maxDeltaRatio * 2.0 * maxAmplitude );

            const lesserIntervalIsAtLeastPartiallyInRange = lesserMax > -maxAmplitude;
            const greaterIntervalIsAtLeastPartiallyInRange = greaterMin < maxAmplitude;

            if ( lesserIntervalIsAtLeastPartiallyInRange ) {

                if ( greaterIntervalIsAtLeastPartiallyInRange ) {

                    // Both intervals are at least partially within range, so choose randomly from the combined interval.

                    // Clamp the intervals
                    lesserMin = Math.max( lesserMin, -maxAmplitude );
                    greaterMax = Math.min( greaterMax, maxAmplitude );

                    const lesserIntervalSize = lesserMax - lesserMin;
                    const greaterIntervalSize = greaterMax - greaterMin;
                    const totalIntervalSize = lesserIntervalSize + greaterIntervalSize;

                    if ( totalIntervalSize === 0.0 ) {

                        // This can occur when the minDeltaRatio and the maxDeltaRatio are the same, making the intervals
                        // each a single point.  Choose randomly between the two points.
                        return NumberUtilities.probability( 0.5 ) ? lesserMin : greaterMin;
                    } else {

                        // The intervals have some size, so choose randomly between them (weighting them by size),
                        // then choose randomly within the chosen one.
                        if ( NumberUtilities.probability( lesserIntervalSize / totalIntervalSize ) ) {
                            return NumberUtilities.getRandomNumber( lesserMin, lesserMax );
                        } else {
                            return NumberUtilities.getRandomNumber( greaterMin, greaterMax );
                        }
                    }
                } else {

                    // Only the lesser interval is within range, so choose randomly from the clamped lesser interval.
                    lesserMin = Math.max( lesserMin, -maxAmplitude );
                    return NumberUtilities.getRandomNumber( lesserMin, lesserMax );
                }
            } else {

                if ( greaterIntervalIsAtLeastPartiallyInRange ) {

                    // Only the greater interval is within range, so choose randomly from the clamped greater interval.
                    greaterMax = Math.min( greaterMax, maxAmplitude );
                    return NumberUtilities.getRandomNumber( greaterMin, greaterMax );
                } else {

                    // Both desired intervals are completely out of range, so maximize the distance moved.
                    return ( previousPositionCoordinate > 0.0 ) ? -maxAmplitude : maxAmplitude;
                }
            }
        }

        /**
         * Returns the index of the amplitude multiplier key frame just before the current time.
         * @returns The index of the amplitude multiplier key frame just before the current time.
         */
        private getAmplitudeKeyFrameIndexJustBeforeCurrentTime() {

            if ( !Utilities.exists( this._amplitudeMultiplierKeyFrames ) ) {
                return undefined;
            }

            for ( let index = 0; index < this._amplitudeMultiplierKeyFrames.length - 1; ++index ) {
                if ( this._timeSinceShakeStart < this._amplitudeMultiplierKeyFrames[index + 1].elapsedTime ) {
                    return index;
                }
            }
            return this._amplitudeMultiplierKeyFrames.length - 1;
        }

        /**
         * Returns the current amplitude multiplier.
         * @returns The current amplitude multiplier.
         */
        private getCurrentAmplitudeMultiplier(): number {

            if ( !Utilities.exists( this._amplitudeMultiplierKeyFrames ) ) {
                return 1.0;
            }

            const index = this.getAmplitudeKeyFrameIndexJustBeforeCurrentTime();
            if ( index === this._amplitudeMultiplierKeyFrames.length - 1 ) {

                // If past the last keyframe, just return its amplitude multiplier.
                return this._amplitudeMultiplierKeyFrames[index].amplitudeMultiplier;
            } else {

                // Determine the ratio (0 to 1) from the key frame just before to the key frame just after.
                const ratioThroughKeyFrameInterval =
                    ( this._timeSinceShakeStart - this._amplitudeMultiplierKeyFrames[index].elapsedTime ) /
                    ( this._amplitudeMultiplierKeyFrames[index + 1].elapsedTime - this._amplitudeMultiplierKeyFrames[index].elapsedTime );

                // Return the interpolated amplitude multiplier between the key frames.
                return Interpolate.linear(
                    this._amplitudeMultiplierKeyFrames[index].amplitudeMultiplier,
                    this._amplitudeMultiplierKeyFrames[index + 1].amplitudeMultiplier,
                    ratioThroughKeyFrameInterval
                );
            }
        }
    }
}