/// <reference path="baseSymbolMatrixAnimator.ts" />

module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs "insert" animation mechanics via physics.
     */
    export class SymbolMatrixPhysicsInsertAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixPhysicsInsertAnimatorConfig>
        implements ISymbolMatrixInsertAnimator, IFactoryProduct {

        private _isFullInsert: boolean;
        private _timings: ISymbolMatrixAnimatorTimings;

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
         * Casted config reference.
         */
        protected _config: SymbolMatrixPhysicsInsertAnimatorConfig;

        /**
         * Creates a SymbolMatrixPhysicsInsertAnimator instance.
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

            this._isFullInsert = params.isFullInsert;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._timings = undefined;
            this._symbol = undefined;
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
                this.onSymbolInsertStart( this._attachedCells[0] );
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
                this.onSymbolInsertComplete( this._attachedCells[0] );
            }
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            this._timings = timings;

            if ( this._attachedCells.length !== 1 || this.resultSymbols.length !== 1 ) {
                throw new Error( "SymbolMatrixPhysicsInsertAnimator only supports one cell/symbol" );
            }

            let symbolName = this.resultSymbols[0];

            // Grab a symbol, add to the matrix, and set the symbol content
            this._symbol = this._matrix.getSymbol();
            this._matrix.addChild( this._symbol );
            this._symbol.swap( symbolName );

            this.prepareMotion();

            // Hide the symbol until its insertion starts
            this._symbol.alpha = 0.0;
            this._symbol.isVisible = false;

            // Emit start signal
            this.onStart.emit( this );
        }

        /**
         * If the animator has not started the actual insert yet, this updates the tween delay to the passed in value
         * @param delay The new delay to use, if the animator has not started yet
         */
        public overrideDelay( delay: number, cellOffset: Vector3 ) {
            if ( this._isDelaying ) {
                this.prepareMotion( delay, cellOffset );
            }
        }

        /** Returns the current delay before starting the insert motion */
        public get delay() {
            return this._delay;
        }

        /**
         * Returns whether the animator is still delaying before starting the insert motion
         * @returns Whether the animator is still delaying before starting the insert motion
         */
        public isDelaying(): boolean {
            return this._isDelaying;
        }

        /** Indicates if this animator is being used for a full insert (all symbols) or new insert (after cascade). */
        public isFullInsert(): boolean {
            return this._isFullInsert;
        }

        /**
         * Returns the animation key to use for the insert animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForInsertAnimation(): string {
            return undefined;
        }

        /**
         * Returns the animation key to use for the land animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForLandAnimation(): string {
            return undefined;
        }

        /**
         * Returns the cell size to use for insert calculations.
         */
        protected getCellSize(): Zen.Vector3 {
            return this._matrix.defaultCellConfig.size;
        }

        /**
         * Returns the position at which this animator's symbol should start animating from.
         */
        protected getStartPosition(): Zen.Vector3 {
            const startPosition = this._attachedCells[0].position.clone();
            this.overrideVectorWithOptionalScaledComponents(
                startPosition,
                this.getCellSize(),
                this._config.startX,
                this._config.startY,
                this._config.startZ
            );
            return startPosition;
        }

        /**
         * Returns the position which this animator's symbol should animate towards.
         */
        protected getVirtualEndPosition(): Zen.Vector3 {
            const virtualEndPos = this._attachedCells[0].position.clone();
            this.overrideVectorWithOptionalScaledComponents(
                virtualEndPos,
                this.getCellSize(),
                this._config.virtualEndX,
                this._config.virtualEndY,
                this._config.virtualEndZ
            );
            return virtualEndPos;
        }

        /**
         * Returns the position which this animator's symbol should resolve after animating.
         */
        protected getEndPosition(): Zen.Vector3 {
            return this._attachedCells[0].position.clone();
        }

        /**
         * Returns the amount to offset the starting position of the animation symbol by.
         * @param baseOffset The base offset to be multiplied.
         */
        protected getAdjustmentOffset( baseOffset: Zen.Vector3 = Zen.Vector3.zero ): Zen.Vector3 {
            return ( baseOffset.clone().multiply( this.getCellSize() ) );
        }

        private prepareMotion( delay?: number, cellOffset?: Vector3 ) {
            const cascadingTimings = this._timings as SymbolMatrixCascadingAnimatorTimings;
            const virtualDuration = cascadingTimings.duration;
            const adjustmentOffset = this.getAdjustmentOffset( cellOffset );

            // Calculate the start position, where the symbol will start its motion
            this._startPos = this.getStartPosition();

            // Calculate the virtual end position.
            const virtualEndPos = this.getVirtualEndPosition();

            // Calculate the direction and distance from start to virtual end
            this._directionVector = virtualEndPos.clone().subtract( this._startPos );
            let virtualDistance = this._directionVector.length();
            this._directionVector.divideScalar( virtualDistance );

            // Calculate the speed necessary to get the symbol from start to virtual end if it were to move at a constant speed
            let constantSpeed = virtualDistance / virtualDuration;

            // Set the starting speed as a multiple of that, as configured
            this._startingSpeed = constantSpeed * this._config.startingSpeedRatio;

            // Calculate the necessary acceleration to move the symbol the specified distance in the specified time, with the
            // specified starting speed
            this._acceleration = 2.0 * ( virtualDistance - this._startingSpeed * virtualDuration ) / ( virtualDuration * virtualDuration );

            // Add on the adjustment to the start position
            this._startPos.add( adjustmentOffset );

            // Compute the actual distance the symbol will move
            let actualDistance = this.getEndPosition().subtract( this._startPos ).length();

            // Calulate the duration.  If acceleration is 0, the first equation will yield 0/0,
            // so the second equation must be used, which works for a constant speed (no acceleration)
            if ( this._acceleration > 0 ) {
                this._duration = ( -this._startingSpeed + Math.sqrt( this._startingSpeed * this._startingSpeed + 2.0 * this._acceleration * actualDistance ) ) /
                    this._acceleration;
            } else {
                this._duration = actualDistance / this._startingSpeed;
            }

            // Move the symbol to the start position
            this._symbol.transform.position = this._startPos.clone();

            // Prepare motion
            this._durationElapsed = 0;
            this._delay = Zen.Utilities.exists( delay ) ? delay : cascadingTimings.delay;
        }

        /**
         * Called when the insert starts.
         * @param cell The affected cell.
         */
        private onSymbolInsertStart( cell: ISymbolMatrixCell ): void {

            if ( Zen.Utilities.exists( cell.getSymbol() ) ) {
                Diagnostics.error( "Cell already has a symbol:", cell );
            }
            cell.setSymbol( this._symbol );

            if ( Zen.Utilities.exists( this._config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( this._symbol, this._config.symbolContainerOnAnimatorStart );
            }

            // Set the animation state.
            this._symbol.setAnimationState( SymbolAnimationStates.INSERT, this.getAnimationKeyForInsertAnimation() );

            // Notify anything interested that this symbol phase has started.
            let event = this._isFullInsert ? CascadeSymbolPhaseEvent.SYMBOL_INSERT_STARTED : CascadeSymbolPhaseEvent.SYMBOL_INSERT_NEW_STARTED;
            let parcel = new SymbolPhaseEventData( event, cell );
            Zen.Message.postPriority( event, parcel );

            this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                cells: [cell],
                symbols: [this._symbol.symbolName],
                reelStripIndex: this._attachedSymbolGroup.groupIndex,
                numShiftsUntilStop: 0
            } );

            // Show the symbol
            this._symbol.transform.position.copyFrom( this.getStartPosition() );
            this._symbol.alpha = 1.0;
            this._symbol.isVisible = true;
        }

        /**
         * Called when the insert ends.
         * @param cell The affected cell.
         */
        private onSymbolInsertComplete( cell: ISymbolMatrixCell ): void {
            let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

            if ( Zen.Utilities.exists( this._config.symbolContainerOnAnimatorComplete ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, this._config.symbolContainerOnAnimatorComplete );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.LAND, this.getAnimationKeyForLandAnimation() );

            // Notify anything interested that this symbol phase has ended.
            let event = this._isFullInsert ? CascadeSymbolPhaseEvent.SYMBOL_INSERT_ENDED : CascadeSymbolPhaseEvent.SYMBOL_INSERT_NEW_ENDED;
            let parcel = new SymbolPhaseEventData( event, cell );
            Zen.Message.postPriority( event, parcel );

            this.onAnimationComplete.emit( this );
            this.onComplete.emit( this );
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
