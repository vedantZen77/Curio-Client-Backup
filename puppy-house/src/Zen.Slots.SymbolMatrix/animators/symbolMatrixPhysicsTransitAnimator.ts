/// <reference path="baseSymbolMatrixAnimator.ts" />

module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "transit" animation mechanics via physics.
     */
    export class SymbolMatrixPhysicsTransitAnimator extends BaseSymbolMatrixAnimator implements ISymbolMatrixAnimator, IFactoryProduct {

        private _transitCell: ISymbolMatrixCell;
        private _startCellOffset: Vector3;
        private _symbolName: string;

        private _directionVector: Vector3;
        private _startingSpeed: number;
        private _acceleration: number;
        private _durationElapsed: number;
        private _duration: number;
        private _delay: number;
        private _startPos: Vector3;
        private _symbol: IDisplaySymbol;
        private _reachedDestination = false;
        private _isDelaying = true;

        /**
         * Creates a SymbolMatrixPhysicsTransitAnimator instance.
         */
        public constructor() {
            super();
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._transitCell = params.transitCell;
            this._startCellOffset = params.startCellOffset.clone();
            this._symbolName = params.symbolName;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._transitCell = undefined;
            this._symbol = undefined;
            this._startCellOffset = undefined;
            this._directionVector = undefined;
            this._startPos = undefined;
            super.destroy();
        }

        /**
         * The update routine for this animator. Is called every frame-tick by the owning symbol matrix.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {
            super.update( deltaTime );

            if ( this._reachedDestination ) {
                return;
            }

            if ( this._delay > 0.0 ) {
                this._delay -= deltaTime;
                if ( this._delay <= 0.0 ) {
                    deltaTime = -this._delay;
                    this._delay = 0.0;
                } else {
                    return;
                }
            }

            if ( this._isDelaying ) {
                this.onSymbolTransitStart( this._symbol );
                this._isDelaying = false;
            }

            this._durationElapsed += deltaTime;
            if ( this._durationElapsed >= this._duration ) {
                this._durationElapsed = this._duration;
                this._reachedDestination = true;
            }

            let distance = ( 0.5 * this._acceleration * this._durationElapsed * this._durationElapsed ) + ( this._startingSpeed * this._durationElapsed );
            this._symbol.transform.position = this._startPos.clone().add( this._directionVector.clone().multiplyScalar( distance ) );

            if ( this._reachedDestination ) {
                this.onSymbolTransitComplete( this._symbol );
            }
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            const config = this._config as SymbolMatrixPhysicsTransitAnimatorConfig;
            const cascadingTimings = timings as SymbolMatrixCascadingAnimatorTimings;
            let cellSize = this._matrix.defaultCellConfig.size;
            let adjustmentOffset = this._startCellOffset.clone().multiply( cellSize );
            let duration = cascadingTimings.duration;

            // Grab a symbol, add to the matrix, and set the symbol content
            this._symbol = this._matrix.getSymbol();
            this._matrix.addChild( this._symbol );
            this._symbol.swap( this._symbolName );

            // Show the symbol
            this._symbol.alpha = 1.0;
            this._symbol.isVisible = true;

            // Calculate the start position, where the symbol will start its motion (ignoring the cell adjustment for now)
            this._startPos = this._transitCell.position.clone();
            this.overrideVectorWithOptionalScaledComponents( this._startPos, cellSize, config.startX, config.startY, config.startZ );

            // Calculate the end position.
            let endPos = this._transitCell.position.clone();
            this.overrideVectorWithOptionalScaledComponents( endPos, cellSize, config.endX, config.endY, config.endZ );

            // Calculate the direction and distance from start to end
            this._directionVector = endPos.clone().subtract( this._startPos );
            let distance = this._directionVector.length();
            this._directionVector.divideScalar( distance );

            // Calculate the speed necessary to get the symbol from start to end if it were to move at a constant speed
            let constantSpeed = distance / duration;

            // Set the starting speed as a multiple of that, as configured
            this._startingSpeed = constantSpeed * config.startingSpeedRatio;

            // Calculate the necessary acceleration to move the symbol the specified distance in the specified time, with the
            // specified starting speed
            this._acceleration = 2.0 * ( distance - ( this._startingSpeed * duration ) ) / ( duration * duration );

            // Add on the adjustment to the start position
            this._startPos.add( adjustmentOffset );

            // Compute the new actual distance the symbol will move, taking the adjustment into account
            let actualDistance = endPos.clone().subtract( this._startPos ).length();

            // Calulate the duration
            this._duration = this.getDuration( actualDistance );

            // Move the symbol to the start position
            this._symbol.transform.position = this._startPos.clone();

            // Prepare motion
            this._delay = cascadingTimings.delay;
            this._durationElapsed = 0.0;

            // Emit start signal
            this.onStart.emit( this );
        }

        /**
         * Returns whether the animator is still delaying before starting the transit motion
         * @returns Whether the animator is still delaying before starting the transit motion
         */
        public isDelaying(): boolean {
            return this._isDelaying;
        }

        /**
         * Immediately cancels the transit, stopping the motion and returning the symbol to the pool
         */
        public cancelTransit() {
            this._reachedDestination = true;
            this.onSymbolTransitComplete( this._symbol );
        }

        /**
         * Returns the transit cell
         * @returns The transit cell
         */
        public get transitCell() {
            return this._transitCell;
        }

        /**
         * Gets the position of the symbol in cell space
         * @returns The position of the symbol in cell space
         */
        public getCellPositionOfSymbol() {
            let pixelPosition = this._symbol.transform.position.clone().subtract( this._matrix.getCellAt2d( 0, 0 ).position );
            return new Vector3( pixelPosition.x / this._matrix.defaultCellConfig.size.x, pixelPosition.y / this._matrix.defaultCellConfig.size.y, 0 );
        }

        /**
         * Gets the time until the symbol reaches the cell position.  This is calculated via distance from the start position.  This method makes
         * no attempt to verify that the provided cell position is actually between the start and end points.  So, this method actually calculates
         * the remaining time until the symbol has traveled a distance equal to the distance between the start position and the provided position.
         * @param cellPosition The target cell position
         * @returns The remaining time until the symbol reaches the cell position
         */
        public getTimeUntilCellPositionReached( cellPosition: Vector3 ) {

            // Get the target pixel position
            let pixelPosition = this._matrix.getCellAt2d( 0, 0 ).position.clone();
            pixelPosition.add( cellPosition.clone().multiply( this._matrix.defaultCellConfig.size ) );

            // Get the distance from the start position.
            let distance = this._startPos.clone().subtract( pixelPosition ).length();

            // Get the duration for the distance needed to travel (from start to target).
            let duration = this.getDuration( distance );

            // Return delay remaining plus duration remaining
            return this._delay + ( duration - this._durationElapsed );
        }

        /**
         * Returns the animation key to use for the transit animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForTransitAnimation(): string {
            return undefined;
        }

        private onSymbolTransitStart( symbol: IDisplaySymbol ): void {

            const config = this._config as SymbolMatrixPhysicsTransitAnimatorConfig;

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorStart );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.TRANSIT, this.getAnimationKeyForTransitAnimation() );
        }

        private onSymbolTransitComplete( symbol: IDisplaySymbol ): void {
            this._matrix.poolSymbol( symbol );
            this.onAnimationComplete.emit( this );
            this.onComplete.emit( this );
        }

        private getDuration( distance: number ) {

            // If acceleration is 0, the first equation will yield 0/0,
            // so the second equation must be used, which works for a constant speed (no acceleration)
            if ( this._acceleration > 0 ) {
                let sqrt = Math.sqrt( this._startingSpeed * this._startingSpeed + 2.0 * this._acceleration * distance );
                return ( -this._startingSpeed + sqrt ) / this._acceleration;
            } else {
                return distance / this._startingSpeed;
            }
        }

        private overrideVectorWithOptionalScaledComponents( vector: Vector3, scale: Vector3, x: number, y: number, z: number ) {

            // Unfortunately, a Vector3 isn't allowed to have an undefined, NaN, or infinite component, so the components must be passed separately

            if ( Zen.Utilities.exists( x ) ) {
                vector.x = x * scale.x;
            }
            if ( Zen.Utilities.exists( y ) ) {
                vector.y = y * scale.y;
            }
            if ( Zen.Utilities.exists( z ) ) {
                vector.z = z * scale.z;
            }
        }
    }
}
