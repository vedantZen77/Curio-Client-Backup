module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs traditional spinning mechanics.
     */
    export class SymbolMatrixSpinAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixSpinAnimatorConfig> implements ISymbolMatrixAnimator {

        /**
         * A symbol's positional offset from its cell.
         */
        protected _offset: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * The amount of change integrated into the offset every second.
         */
        protected _speed: number = 0;

        /**
         * The number of shifts that must occur before the animator can stop.
         */
        protected _numShiftsUntilStop: number = 0;

        /**
         * Flag that is set when a quick stop has been requested.
         */
        protected _quickStopRequested: boolean = false;

        /**
         * Internal animator clock.
         */
        protected _clock: SymbolMatrixAnimatorClock;

        /**
         * True if the animator is currently spinning.
         */
        protected _isSpinning: boolean = false;

        /**
         * True if the animator is currently playing its stop sequence.
         */
        protected _isStopping: boolean = false;

        /**
         * True if the animator is fully stopped.
         */
        protected _isStopped: boolean = false;

        /**
         * True if the animator is currently breathing.
         */
        protected _isBreathing: boolean = false;

        /**
         * True if the animator has been started.
         */
        protected _isStarted: boolean = false;

        /**
         * True if the reel is decelerating.
         */
        protected _isDecelerating: boolean = false;

        /**
         * True if the reel started decelerating.
         */
        protected _startedDecelerating: boolean = false;

        /**
         * The remaining delay before the deceleration begins.
         */
        protected _decelerationDelay: number;

        /**
         * The minimum speed to decelerate to.
         */
        protected _decelerationMinSpeed: number;

        /**
         * The timings index of this animator.
         */
        protected _timingsIndex: number;

        /**
         * Deceleration scalar.
         */
        protected _decelerationRate: number = 1.0;

        /**
         * Number of shifts performed during the lifecycle of this animator.
         */
        protected _numShifts: number = 0;

        /**
         * Signal: Dispatched when the animator starts the bounce.
         */
        public onBounceStarted: Zen.ISignal;

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._index = parseInt( params.index, 10 );
            this._timingsIndex = params.timingsIndex;

            this.direction = this._config.direction.clone();

            this.onBounceStarted = new BaseSignal();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._clock?.destroy();
            this._offset?.destroy();

            this._clock = undefined;
            this._offset = undefined;

            this.onBounceStarted?.unregisterAllListeners();
            this.onBounceStarted = undefined;

            super.destroy();
        }

        /**
         * Returns true if the animator is currently spinning.
         */
        public get isSpinning(): boolean {
            return this._isSpinning;
        }

        /**
         * Returns true if the animator is currently stopping.
         */
        public get isStopping(): boolean {
            return this._isStopping;
        }

        /**
         * Returns true if the animator has stopped.
         */
        public get isStopped() {
            return this._isStopped;
        }

        /**
         * Returns true if the animator started decelerating (even if it later stopped decelerating).
         */
        public get startedDecelerating() {
            return this._startedDecelerating;
        }

        /**
         * Returns the velocity of this animator.
         */
        public get velocity(): Zen.Vector3 {
            return Vector3.multiplyScalar( this.direction, this._speed );
        }

        /**
         * Returns the number of shifts performed during the lifecycle of this animator.
         */
        public get numShifts(): number {
            return this._numShifts;
        }

        /**
         * Returns the number of shifts remaining until the animator stops.
         * This value is only relevant if the animator is currently stopping.
         */
        public get numShiftsUntilStop(): number {
            return this._numShiftsUntilStop;
        }

        /**
         * Returns the name of the current spin config.
         */
        public get spinConfigName() {
            return this._config?.name;
        }

        /**
         * Returns the timings index of the animator.
         */
        public get timingsIndex() {
            return this._timingsIndex;
        }

        /**
         * Swaps the configuration for this animator, which can be performed during
         * its lifecycle and at runtime.
         * @param config
         */
        public swapConfig( config: ISymbolMatrixAnimatorConfig ): void {
            this.unsubscribeAnimatorMessages();
            super.swapConfig( config );

            // Save reference to new config
            this._config = config as SymbolMatrixSpinAnimatorConfig;

            // Listen for animator messages
            this.subscribeAnimatorMessages();
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            const spinTimings = timings as SymbolMatrixSpinAnimatorTimings;
            this._isStarted = true;

            // Create clock
            this._clock = new SymbolMatrixAnimatorClock( this._timingsIndex, spinTimings.clockTimings, this._config.timingModes );
            this._clock.setMode( Zen.DataManager.getValue<string>( SymbolMatrixInputs.MODE, this._matrix.name ) );

            // TODO: Configurable array of quickstop messages
            this.subscribe( SymbolMatrixInputs.REQUEST_QUICK_STOP, this.onQuickStopRequested.bind( this ) );
            this.subscribe( SymbolMatrixInputs.MODE_CHANGED, this.onSpinModeChanged.bind( this ) );
            this.subscribe( SymbolMatrixMode.Messages.Operations.DO_SET_MODE_TIMES, this.onSetCurrentModeTimes.bind( this ) );

            // Listen for animator messages
            this.subscribeAnimatorMessages();
        }

        /**
         * Sets the animator to begin stopping.
         */
        public stop(): void {
            if ( !Zen.Utilities.exists( this.resultSymbols ) ) {
                throw new Error( `Attempted to stop a SpinAnimator without a result set. Was SetReelStopsAction not executed before attempting?` );
            }

            this._clock.setPhase( DefaultSymbolMatrixPhases.STOP );
        }

        /**
         * Performs a hard-stop. When called, a stop will immediately occur.
         */
        public complete(): void {
            this._isSpinning = false;
            this._isStopping = false;
            this._isStopped = true;

            // Once stopped no longer handle spin mode changes
            this.unregisterAllSubscriptions();

            // Update all symbols attached to this animator
            this._matrix.operate(
                SymbolMatrixOperations.REPLACE_SYMBOL,
                {
                    cells: this._attachedCells,
                    symbols: this.resultSymbols,
                    animationStates: this.resultAnimationStates,
                    reelStripIndex: this._attachedSymbolGroup.groupIndex,
                    symbolMetaData: this.resultSymbolMetaData,
                    numShiftsUntilStop: 0,
                    animator: this
                }
            );

            // Send out phase data for the stopped animator.
            let phaseData: SymbolMatrixPhaseEventData = new SymbolMatrixPhaseEventData( DefaultSymbolMatrixPhases.STOP, this._matrix, this._attachedCells );
            Zen.Message.postPriority( DefaultSymbolMatrixPhases.STOP, phaseData, this );

            // Post LANDED messages
            // TODO: Configurable
            Zen.Message.postPriority( SymbolMessages.ANIMATOR_COMPLETE, this );
            Zen.Message.postPriority( SymbolMessages.ANIMATOR_COMPLETE + ":" + this.attachedSymbolGroup?.groupIndex, this );

            // Perform bounce.
            this.bounce();
        }

        /**
         * The update routine for this animator.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {

            // Ignore updates if animator not yet started
            if ( !this._isStarted || this._isStopped ) {
                return;
            }

            // Increment internal time
            this._clock.update( deltaTime );

            // Detect spin-start and spin-stop conditions
            let canSpinStart = !this._isSpinning && this._clock.getPhaseTime( DefaultSymbolMatrixPhases.START ) <= 0;
            let canSpinStop = !this._isStopping && this._clock.getPhaseTime( DefaultSymbolMatrixPhases.STOP ) <= 0 && this.canStopIfClockIsReady();

            // Trigger spin-start or spin-stop if allowed
            if ( canSpinStart ) {
                this.startSpinning();
            } else if ( canSpinStop ) {
                this.stopSpinning();
            }

            // Spin step
            if ( this._isBreathing || this._isSpinning ) {
                this.spinStep( deltaTime );
            }
        }

        /**
         * Called to determine if the reel can begin the stopping process once its clock is ready.
         * Default behavior is to return true, but this can be overridden to include additional conditions.
         * @returns Whether the reel can begin the stopping process once its clock is ready.
         */
        protected canStopIfClockIsReady(): boolean {
            return Zen.Utilities.exists( this.resultSymbols ) && this.resultSymbols.length > 0;
        }

        /**
         * Called to determine if the reel can perform a shift on this update.
         * Default behavior is true if the bottom symbol has exited its cell's boundary, but this can be overridden for custom behavior.
         * @returns Whether this animator should perform a shift on this update.
         */
        protected canShift(): boolean {

            // On our final shift before bouncing, we want to allow our symbol to exceed beyond the boundary by our configured
            // bounce distance. This results in much nicer looking, natural bounces.
            const isFinalShift = ( this._isStopping && this._numShiftsUntilStop === 1 );

            const lastCell = this.getEdgeCells()[1];
            return this.getDistanceSymbolIsOutsideCellBoundary( lastCell, lastCell.getBoundary(), isFinalShift ) > 0;
        }

        /**
         * Returns the edge cells (first and last, based on direction) as a tuple.
         */
        protected getEdgeCells(): [ISymbolMatrixCell, ISymbolMatrixCell] {
            if ( this.direction.x < 0 || this.direction.y < 0 ) {
                return [this._attachedCells[this._attachedCells.length - 1], this._attachedCells[0]];
            } else {
                return [this._attachedCells[0], this._attachedCells[this._attachedCells.length - 1]];
            }
        }

        /**
         * Utility method that determines how far the passed symbol is outside the passed boundary, using special cases depending on the direction.
         * If not outside the passed boundary, a negative number is returned, indicating how close it is to the boundary.
         *
         * @param cell The cell whose symbol should be boundary checked.
         * @param boundary The boundary to check the symbol's position against.
         * @param considerBounce Whether or not bounce distance should be considered as additional temporary extension of the boundary.
         */
        protected getDistanceSymbolIsOutsideCellBoundary( cell: ISymbolMatrixCell, boundary: Zen.Rectangle, considerBounce: boolean ): number {
            const symbol = cell.getSymbol();

            // Set additional offset if bounce should be considered (if bounce duration > 0)...
            const offsetVector = ( considerBounce && this._config.bounce.duration > 0 ) ?
                Vector3.multiply( this._config.bounce.distance, this.direction ) :
                Vector3.zero;

            let distance = 0;
            if ( this.direction.x !== 0 ) {
                if ( this.direction.x > 0 ) {
                    distance = ( symbol.transform.position.x - cell.size.x ) - ( boundary.right + offsetVector.x );
                } else {
                    distance = ( boundary.left + offsetVector.x ) - ( symbol.transform.position.x + cell.size.x );
                }
            } else if ( this.direction.y !== 0 ) {
                if ( this.direction.y > 0 ) {
                    distance = ( symbol.transform.position.y - cell.size.y ) - ( boundary.bottom + offsetVector.y );
                } else {
                    distance = ( boundary.top + offsetVector.y ) - ( symbol.transform.position.y + cell.size.y );
                }
            } else if ( this.direction.y !== 0 ) {
                throw new Error( "Z direction not implemented." );
            }

            return distance;
        }

        /**
         * Performs the bounce animation sequence.
         */
        protected bounce(): void {
            // Check if ultimate maxways animation is playing - if so, wait for it to complete
            const ULTIMATE_MAXWAYS_PLAYING_KEY = "Game.Maxways.UltimateMaxwaysPlaying";
            const isUltimateMaxwaysPlaying = Zen.DataManager.getValue<boolean>( ULTIMATE_MAXWAYS_PLAYING_KEY );

            if ( isUltimateMaxwaysPlaying ) {
                // Wait for ultimate maxways animation to complete before bouncing
                // Subscribe to the hide message which indicates animation is complete
                const subscriptionId = Zen.MessagePublisher.subscribe(
                    "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION",
                    () => {
                        Zen.MessagePublisher.unsubscribe( subscriptionId );
                        // Now proceed with bounce
                        this.performBounceInternal();
                    }
                );
                return;
            }

            // No ultimate maxways animation, proceed with bounce
            this.performBounceInternal();
        }

        /**
         * Performs the actual bounce animation sequence.
         */
        protected performBounceInternal(): void {
            // Post BOUNCE_STARTED
            Zen.Message.postPriority( SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED, this );
            Zen.Message.postPriority( SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED + ":" + this.attachedSymbolGroup?.groupIndex, this );
            this.onBounceStarted.emit( this );

            // Skip the bounce if duration is 0.
            if ( this._config.bounce.duration > 0 ) {
                this.applyBreatheBounce( this._config.bounce, this.onBounceComplete.bind( this ), true );
            } else {

                // Snap to final position instead.
                for ( const cell of this._attachedCells ) {
                    cell.getSymbol().transform.position.copyFrom( this.getCellSymbolPosition( cell ) );
                }
                this.onBounceComplete();
            }
        }

        /**
         * Tween event: Bounce complete.
         */
        protected onBounceComplete(): void {
            this.onAnimationComplete.emit( this );
            this.onComplete.emit( this );

            this.unregisterAllSubscriptions();
        }

        /**
         * Updates the internal variable representing the number of shifts to be performed before coming to a stop.
         */
        protected updateNumShiftsUntilStop(): void {
            const symbolGrid = this._matrix.getModel<SymbolMatrixSymbolGridModel>( Zen.Slots.SymbolMatrixModelTypes.GRID );
            if ( symbolGrid ) {
                this._numShiftsUntilStop = symbolGrid.numShiftsRequired;
            }
        }

        /**
         * When called, will begin the start-spinning sequence.
         */
        protected startSpinning(): void {
            this._isSpinning = true;

            // Apply initial speed (uses turbo values if turbo spin is active)
            this._speed = this.getInitialSpeed();

            // Apply turbo spin speed multipliers if turbo spin is active
            this.applyTurboSpinSpeedMultiplier();

            // Reduce stop time for turbo spin if active
            this.reduceTurboSpinStopTime();

            // Perform breathe (or skip if breath duration is 0)
            if ( this._config.breathe.duration > 0 ) {
                this.breathe();
            } else {
                this.onBreatheComplete();
            }

            // Emit start signal
            this.onStart.emit( this );
        }

        /**
         * When called, will begin the stop-spinning sequence. Note this will not result in an
         * immediate stop, but instead will begin the stop-spin sequence.
         */
        protected stopSpinning(): void {
            if ( !Zen.Utilities.exists( this.resultSymbols ) ) {
                throw new Error( `Attempted to stop a SpinAnimator without a result set. Was SetReelStopsAction not executed before attempting?` );
            }

            // Enter stop phase
            this._isStopping = true;
            this._clock.setPhase( DefaultSymbolMatrixPhases.STOP );

            this.updateNumShiftsUntilStop();

            // Add any configured additional shifts

            // TODO: numExtraShiftsUntilStop needs to be re-implemented by queueing symbol results
            // in the SymbolMatrixSymbolGridModel.
            // FIXME: A substitute is needed, using this now will alter landing reel results
            // this._numShiftsUntilStop += this._config.numExtraShiftsUntilStop.getValue( this );

            // Insert result
            this._matrix.operate( SymbolMatrixOperations.INSERT_RESULT, {
                index: this._attachedSymbolGroup.groupIndex,
                symbols: this.resultSymbols,
                position: this.resultPosition,
            } );

            // Update reel offsets from result, additionally offsetting by numShiftsUntilStop. This functionality is retained for legacy or
            // simple games that use the offsets module in lieu of the symbol grid model.
            const offsetsModel = this._matrix.getModel<Zen.Slots.SymbolMatrixReelOffsetsModel>( Zen.Slots.SymbolMatrixModelTypes.OFFSETS );
            if ( offsetsModel ) {
                if ( this.direction.y !== 0 ) {
                    offsetsModel.setOffsetAt( this._attachedSymbolGroup.groupIndex, this.resultPosition + this._numShiftsUntilStop );
                } else {
                    offsetsModel.setOffsetAt( this.resultPosition + this._numShiftsUntilStop, this._attachedSymbolGroup.groupIndex );
                }
            }

            if ( this._config.adjustSpeedForConsistentStopTime.getValue( { timingsIndex: this._timingsIndex } ) ) {
                this.adjustSpeedForConsistentStopTime();
            }
        }

        /**
         * Applies the provided positional deltas to the symbols attached to this animator.
         * @param delta The delta to apply.
         */
        protected updateSymbolPositions( delta: Zen.Vector3 ): void {
            for ( let cell of this._attachedCells ) {
                cell.getSymbol().transform.position.add( delta );
            }
        }

        /**
         * Performs the breath animation sequence.
         */
        protected breathe(): void {
            this._isBreathing = true;
            this._offset.copyFrom( this.applyBreatheBounce( this._config.breathe, this.onBreatheComplete.bind( this ), false ) );
        }

        /**
         * Returns the position symbols in the given cell should be at when resolved.
         * By default this is just the cell's position but exists to be overridden by subclasses if needed.
         */
        protected getCellSymbolPosition( cell: ISymbolMatrixCell ): Vector3 {
            return cell.position.clone();
        }

        /**
         * Applies the given breathe-bounce config to all attached cells then runs the given callback.
         * @param config The breathe-bounce config to use for animating the attached cells.
         * @param completionCallback The callback to run after the breathe/bounce is applied.
         * @param useDistanceAsInitialOffset If true, the distance from the passed breathe-bounce config will instead be applied
         *  as an immediate offset to all symbols, then they will be tween backed to their original location.
         * @returns The vector that was calculated as the offset to apply to all symbols.
         */
        private applyBreatheBounce(
            config: SymbolMatrixSpinAnimatorBreatheBounceConfig,
            completionCallback: () => void,
            useDistanceAsInitialOffset: boolean
        ): Zen.Vector3 {
            const targetOffset = Vector3.multiply( config.distance, this.direction );

            // Perform tween on all cells
            for ( const cell of this._attachedCells ) {
                const symbol = cell.getSymbol();

                // Prepare motion.
                const targetPosition = this.getCellSymbolPosition( cell );

                if ( useDistanceAsInitialOffset ) {
                    symbol.transform.position.copyFrom( Vector3.add( targetPosition, targetOffset ) );
                } else {
                    targetPosition.add( targetOffset );
                }

                // Animate motion.
                const onComplete = cell.index === this._attachedCells[0].index ? completionCallback : undefined;
                Zen.Tween.to(
                    symbol.transform.position,
                    config.duration,
                    targetPosition.getObjectWithComponents(),
                    { ease: Zen.Interpolate.InterpolateMap[config.ease] }
                ).onComplete( onComplete );
            }

            return targetOffset;
        }

        /**
         * Called when the breathe has completed (or was skipped if no breathe was configured).
         */
        private onBreatheComplete(): void {
            this._isBreathing = false;
            this._isSpinning = true;
        }

        /**
         * Performs a single step during a spin.
         */
        private spinStep( deltaTime: number ): void {

            // Detect queued quickstop
            if ( this.resultSymbols && this._quickStopRequested ) {
                this.quickStop();
                return;
            }

            // Update speed and position, and then apply the position to the symbol
            const oldOffset = this._offset.clone();
            this.updateSpeedAndPosition( deltaTime );
            const offsetDelta = Zen.Vector3.subtract( this._offset, oldOffset );
            this.updateSymbolPositions( offsetDelta );

            // Handle shift. Shifts will occur until symbols are back within cell bounds.
            while ( this.handleShift() ) {
                // Intentionally empty
            }

            // Detect complete-start
            if ( this._isStopping && this._numShiftsUntilStop <= 0 ) {

                // Ensure we haven't shifted too many times at the end of the spin
                assert( this._numShiftsUntilStop === 0, "_numShiftsUntilStop should never be below zero" );

                this.complete();
            }
        }

        /**
         * Detects and handles shifts.
         */
        private handleShift(): boolean {

            const edgeCells = this.getEdgeCells();
            const cell0 = edgeCells[0];
            const cell1 = edgeCells[1];

            // Bail out if a shift can't currently occur.
            if ( !( this.canShift() ) ) {
                return false;
            }

            // Boundary was crossed, so perform a shift...
            this._numShifts++;

            // Offset symbol
            this._offset.subtract( Vector3.multiply( cell1.size, this.direction ) );

            // Perform PRE-SHIFT operation
            this._matrix.operate( SymbolMatrixOperations.PRE_SHIFT, {
                index: this._attachedSymbolGroup.groupIndex,
                delta: this.direction,
                animator: this
            } );

            // Perform SHIFT operation
            this._matrix.operate( SymbolMatrixOperations.SHIFT, {
                index: this._attachedSymbolGroup.groupIndex,
                delta: this.direction,
                animator: this
            } );

            let didReplaceSymbol = false;

            // Check if currently in process of stopping
            if ( this._isStopping ) {

                // Count shift
                this._numShiftsUntilStop--;

                // If a result is set, perform UPDATE_SYMBOL operation on top-most symbol. This will update the incoming
                // symbol to match the result, allowing for a seamless reel stop with no visible symbol snapping.
                if ( this.resultSymbols.length > 0 ) {

                    // Derive the index from the resultSymbols to bring in next. If spinning left or up, we want to start
                    // at the end of the array and work backwards.
                    const resultIndex = this.isPositiveSpinDirection()
                        ? this._numShiftsUntilStop
                        : this.resultSymbols.length - 1 - this._numShiftsUntilStop;

                    const symbolToReplace = this.resultSymbols[Math.max( 0, resultIndex )];

                    // If `resultIndex` is beyond the length of `resultSymbols`, there will be no symbol.
                    // This can occur if the spin animator was configured to do extra shifts on stop that
                    // extend beyond the padding.
                    if ( Utilities.exists( symbolToReplace ) ) {

                        const symbolMetaData = ( Utilities.exists( this.resultSymbolMetaData ) ) ?
                            [this.resultSymbolMetaData[Math.max( 0, resultIndex )]] : undefined;

                        const animationStates = ( Utilities.exists( this.resultAnimationStates ) ) ?
                            [this.resultAnimationStates[Math.max( 0, resultIndex )]] : undefined;

                        this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                            cells: [cell0],
                            symbols: [symbolToReplace],
                            reelStripIndex: this._attachedSymbolGroup.groupIndex,
                            symbolMetaData,
                            animationStates,
                            numShiftsUntilStop: this._numShiftsUntilStop
                        } );

                        didReplaceSymbol = true;
                    }
                }
            }

            if ( !didReplaceSymbol ) {

                // Perform REPLACE_SYMBOL operation on cell0 symbol. As we are not providing a symbol, the next natural symbol
                // in reel strip will be applied.
                this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                    cells: [cell0],
                    reelStripIndex: this._attachedSymbolGroup.groupIndex,
                    numShiftsUntilStop: this._isStopping ? this._numShiftsUntilStop : undefined
                } );
            }

            // Perform POST_SHIFT operation
            this._matrix.operate( SymbolMatrixOperations.POST_SHIFT, {
                index: this._attachedSymbolGroup.groupIndex,
                delta: this.direction,
                animator: this
            } );

            // Attempt another shift if the spin animator hasn't reached the stop target.
            return ( !this.isStopping || this.numShiftsUntilStop > 0 );
        }

        /**
         * Calls updateSpeedAndPositionImpl() with appropriate deltaTimes, separating non-deceleration
         * calculations from decelerating calculations as appropriate.
         * @param deltaTime The delta time
         */
        private updateSpeedAndPosition( deltaTime: number ): void {
            if ( this._isBreathing ) {
                return;
            }

            if ( this._isDecelerating && this._decelerationDelay > 0.0 ) {
                if ( this._decelerationDelay >= deltaTime ) {

                    // If in the deceleration delay, and it won't expire this frame, just decrement and do
                    // a full update with deltaTime
                    this._decelerationDelay -= deltaTime;
                    this.updateSpeedAndPositionImpl( deltaTime );
                } else {

                    // If the deceleration delay is expiring this frame, update with what's left of it before enabling
                    // deceleration
                    this.updateSpeedAndPositionImpl( this._decelerationDelay );

                    // Subtract off the remaining delay
                    deltaTime -= this._decelerationDelay;
                    this._decelerationDelay = 0.0;

                    // Update with the time left over after the delay (and now with deceleration active)
                    this.updateSpeedAndPositionImpl( deltaTime );
                }
            } else {

                // Do a full update with deltaTime
                this.updateSpeedAndPositionImpl( deltaTime );
            }
        }

        /**
         * Updates the speed (based on linear acceleration and exponential deceleration), and the position from the speed.
         * The calculations are done so that the movement of the animator is frame rate independent.
         * @param deltaTime The delta time
         */
        private updateSpeedAndPositionImpl( deltaTime: number ) {

            // Validate speed is a valid number before calculations
            if ( isNaN( this._speed ) || !isFinite( this._speed ) ) {
                this._speed = this.getInitialSpeed() || 0;
            }

            // This is just a reference frame rate, and is not an attempt to guess what the actual frame rate is.  It's just chosen
            // as a reference for how often the configured deceleration rate should be applied.  The code below makes the speed
            // and displacement updates frame rate independent.
            const referenceFrameRate = 1 / 60.0;

            let startSpeed = this._speed;
            let displacement: number;

            if ( this._isDecelerating && this._decelerationDelay <= 0.0 && this._decelerationRate !== 1.0 ) {

                if ( this._speed > this._decelerationMinSpeed ) {

                    // Apply the deceleration rate to the speed for the number of "reference frame lengths"
                    this._speed *= Math.pow( this._decelerationRate, deltaTime / referenceFrameRate );

                    if ( this._speed < this._decelerationMinSpeed ) {

                        // This line of code should be the only thing in this method that's *not* frame rate independent.
                        // Ideally, the displacement update that follows should be broken into two parts, one before the speed reached
                        // the min speed somewhere within the frame, and one after.  Instead, it's assuming the min speed was reached at
                        // the exact end of the frame.  This slight imperfection is only on the frame where it reaches the min speed,
                        // and shouldn't cause any issues in practice.  TODO: Improve the math to make it frame rate independent.
                        this._speed = this._decelerationMinSpeed;
                    }

                    // Calculate the displacement as the "area under the graph" of the speed's exponential function
                    displacement = ( this._speed - startSpeed ) / Math.log( this._decelerationRate ) * referenceFrameRate;
                } else {

                    // Calculate the displacement from the constant speed
                    displacement = this._speed * deltaTime;
                }
            } else {

                // Apply the acceleration rate to the speed over the elapsed time (uses turbo values if turbo spin is active)
                this._speed += this.getAcceleration() * deltaTime;

                // If a maximum speed was defined (uses turbo values if turbo spin is active)
                const maxSpeed = this.getMaxSpeed();
                if ( maxSpeed > 0 ) {

                    // Cap the acceleration at the max speed
                    this._speed = Math.min( this._speed, maxSpeed );
                }

                // Because the velocity changes linearly here, the "area under the graph" can be calculated from the
                // average speed over the frame
                displacement = 0.5 * ( this._speed + startSpeed ) * deltaTime;
            }

            // Validate displacement before applying to prevent NaN errors
            if ( isNaN( displacement ) || !isFinite( displacement ) ) {
                displacement = 0;
            }

            // Validate speed after calculations
            if ( isNaN( this._speed ) || !isFinite( this._speed ) ) {
                this._speed = this.getInitialSpeed() || 0;
            }

            // Apply the displacement
            this._offset.add( Vector3.multiplyScalar( this.direction, displacement ) );
        }

        /**
         * Resets the position of all attached cell symbols, setting their position to the origin of the cell.
         */
        private resetPositions(): void {
            for ( let cell of this._attachedCells ) {
                let symbol = cell.getSymbol();

                this._offset.setValues( 0, 0, 0 );

                symbol.transform.position.copyFrom( this.getCellSymbolPosition( cell ) );
            }
        }

        /**
         * Initiates a quick stop. If a result has not yet been set, the request will be queued.
         */
        private quickStop(): void {
            if ( this.resultSymbols ) {
                this._clock.setMode( SymbolMatrixModes.QUICK_STOP );

                this._quickStopRequested = false;

                if ( this._isDecelerating && this._config.deceleration.slamToMaxSpeedOnQuickStop ) {
                    this._speed = this.getMaxSpeed();
                    this._isDecelerating = false;
                }
            } else {
                this._quickStopRequested = true;
            }
        }

        /**
         * Subscribes to any messages defined within the animator.
         */
        private subscribeAnimatorMessages(): void {
            if ( Utilities.exists( this._config.deceleration ) ) {
                this.subscribeAll( this._config.deceleration.startMessages, this.onDecelerationStartRequested.bind( this ) );
            }
        }

        /**
         * Subscribes to any messages defined within the animator.
         */
        private unsubscribeAnimatorMessages(): void {
            if ( Utilities.exists( this._config.deceleration ) ) {
                this.unregisterSubscriptions( this._config.deceleration.startMessages );
            }
        }

        /**
         * Message: User has requested a quick stop.
         * @param msg
         */
        private onQuickStopRequested( msg: Zen.IMessage ): boolean {
            this.quickStop();
            return true;
        }

        /**
         * Message: The spin mode has been changed.
         * @param msg
         */
        private onSpinModeChanged( msg: Zen.IMessage ): boolean {
            const mode = msg.parcel as string;

            // Update mode
            this._clock.setMode( mode );

            // Handle anticipation cases
            if ( mode.toLowerCase().indexOf( SymbolMatrixModes.ANTICIPATION ) !== -1 ) {

                // Will prevent the animator from stopping in cases where our timings are very low and
                // a stop may have already been queued. This is likely to happen when swapping out of quick spin.
                // TODO: Fix this in a better way so custom spin timing modes don't break here.
                this._isStopping = false;
            }

            // Handle quick stop case
            if ( mode === SymbolMatrixModes.QUICK_STOP ) {
                this.quickStop();
            }

            // Handle quick spin case
            if ( mode === SymbolMatrixModes.QUICK_SPIN ) {
                if ( this._isDecelerating && this._config.deceleration.slamToMaxSpeedOnQuickSpin ) {
                    this._speed = this.getMaxSpeed();
                    this._isDecelerating = false;
                }
            }

            if ( mode === SymbolMatrixModes.TURBO_SPIN ) {
                // Apply turbo spin speed with per-reel multipliers (uses turbo max speed)
                const baseSpeed = this.getMaxSpeed();
                const speedMultiplier = this.getTurboSpinSpeedMultiplier();
                this._speed = baseSpeed * speedMultiplier;
                this._isDecelerating = false;
                this._decelerationDelay = 0;
                
                // Reduce the time between spin start and stop for turbo spin
                // Reduce STOP phase time to 30% of original to make reels stop much faster
                const currentStopTime = this._clock.getPhaseTime( DefaultSymbolMatrixPhases.STOP );
                if ( currentStopTime > 0 ) {
                    const reducedStopTime = currentStopTime * 0.05;
                    // Use current mode (already set by setMode above) by not specifying mode parameter
                    this._clock.setTimes( reducedStopTime, undefined, DefaultSymbolMatrixPhases.STOP );
                }
            }

            return true;
        }

        /**
         * Handles incoming messages to dynamically set mode times.
         * @param msg Incoming trigger message, expects a number[] or number with time information to set for this
         * { mode, phase, animator/timing index } combination.
         */
        private onSetCurrentModeTimes( msg: IMessage ): boolean {
            const modeParcel: ISymbolMatrixSetModeTimingMessageParameters = msg.parcel as ISymbolMatrixSetModeTimingMessageParameters;
            let time: number;

            if ( Array.isArray( modeParcel.timings ) ) {
                time = ( modeParcel.timings as number[] )[this._timingsIndex];
            } else {
                time = modeParcel.timings as number;
            }

            if ( isNaN( time ) ) {
                zenDiagnostics.error( "SymbolMatrixSpinAnimator.onSetCurrentModeTimes expects a number or number[] parcel for animator: " + this.name + ", but received " + msg.parcel );
                return false;
            }
            this._clock.setTimes( time, modeParcel.mode, modeParcel.phase );
            return true;
        }

        /**
         * Message: Deceleration requested
         * @param msg
         */
        private onDecelerationStartRequested( msg: IMessage ): boolean {
            this._decelerationRate = this._config.deceleration.rate;
            this._decelerationDelay = this._config.deceleration.delay;
            this._decelerationMinSpeed = this._config.deceleration.minSpeed;
            this._isDecelerating = true;
            this._startedDecelerating = true;
            return true;
        }

        /**
         * Returns TRUE if the spin direction is positive along any axis.
         */
        private isPositiveSpinDirection(): boolean {
            return this.direction.x > 0 ||
                this.direction.y > 0 ||
                this.direction.z > 0;
        }

        /**
         * Adjusts speed for consistent stop time.  See documentation of "adjustSpeedForConsistentStopTime" config field.
         */
        private adjustSpeedForConsistentStopTime() {

            const cell = this.getEdgeCells()[1];

            const actualDistanceUntilNextShift = -this.getDistanceSymbolIsOutsideCellBoundary( cell, cell.getBoundary(), false );
            const averageDistanceUntilNextShift = 0.5 * cell.size.y;
            const distanceOfAllOtherRemainingShifts = ( this._numShiftsUntilStop - 1 ) * cell.size.y;
            const distanceOfFinalBounce = this.getBounceDistanceInDirectionOfMotion();

            const actualDistanceRemaining = actualDistanceUntilNextShift + distanceOfAllOtherRemainingShifts + distanceOfFinalBounce;
            const averageDistanceRemaining = averageDistanceUntilNextShift + distanceOfAllOtherRemainingShifts + distanceOfFinalBounce;

            // Validate values before division to prevent NaN
            if ( averageDistanceRemaining <= 0 || isNaN( averageDistanceRemaining ) || isNaN( actualDistanceRemaining ) ) {
                return; // Skip adjustment if invalid values detected
            }

            // Adjust the speed so that the time remaining is what it would be if the actual distance remaining was the average distance
            // remaining and the speed wasn't adjusted.  This makes the stop time consistent, and independent of the symbol offsets within
            // their cells at the time the stopping process begins.
            this._speed *= ( actualDistanceRemaining / averageDistanceRemaining );
        }

        /**
         * Returns the bounce distance in the direction of motion.
         * (The bounce distance should typically be configured as positive, regardless of the spin direction).
         */
        private getBounceDistanceInDirectionOfMotion(): number {
            if ( this._config.bounce?.duration > 0 ) {
                if ( this.direction.x !== 0 ) {
                    return this._config.bounce.distance.x;
                } else if ( this.direction.y !== 0 ) {
                    return this._config.bounce.distance.y;
                } else {
                    throw new Error( "Z direction not implemented." );
                }
            } else {
                return 0;
            }
        }

        /**
         * Gets the acceleration value for turbo spin, or normal spin if not turbo.
         * @returns Acceleration value
         */
        private getAcceleration(): number {
            if ( this.isTurboSpinActive() && Zen.Utilities.exists( this._config.turboSpin ) ) {
                return this._config.turboSpin.acceleration; // Turbo spin acceleration
            }
            return this._config.spin.acceleration;
        }

        /**
         * Gets the initial speed value for turbo spin, or normal spin if not turbo.
         * @returns Initial speed value
         */
        private getInitialSpeed(): number {
            if ( this.isTurboSpinActive() && Zen.Utilities.exists( this._config.turboSpin ) ) {
                return this._config.turboSpin.initialSpeed; // Turbo spin initial speed
            }
            return this._config.spin.initialSpeed;
        }

        /**
         * Gets the max speed value for turbo spin, or normal spin if not turbo.
         * @returns Max speed value
         */
        private getMaxSpeed(): number {
            if ( this.isTurboSpinActive() && Zen.Utilities.exists( this._config.turboSpin ) ) {
                return this._config.turboSpin.maxSpeed; // Turbo spin max speed
            }
            return this._config.spin.maxSpeed;
        }

        /**
         * Checks if turbo spin is currently active.
         * @returns True if turbo spin is active
         */
        private isTurboSpinActive(): boolean {
            const currentMode = Zen.DataManager.getValue<string>( SymbolMatrixInputs.MODE, this._matrix.name );
            return ( currentMode === SymbolMatrixModes.TURBO_SPIN ) || 
                   Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN );
        }

        /**
         * Calculates the speed multiplier for turbo spin based on reel index using geometric progression.
         * All speeds are increased by 4x base multiplier (2x faster than previous 2x).
         * First 3 reels: fast and decreasing (6.4x, 5.12x, 4.4x)
         * Next 3 reels: normal and slow (4.0x, 3.4x, 2.88x)
         * @returns Speed multiplier for this reel
         */
        private getTurboSpinSpeedMultiplier(): number {
            const reelIndex = this._timingsIndex;
            const baseSpeedMultiplier = 10.0; // Overall 4x speed increase (2x faster than before)
            
            // First 3 reels: fast and decreasing with geometric progression
            // Reel 0: 6.4x (fastest), Reel 1: 5.12x, Reel 2: 4.4x
            if ( reelIndex < 3 ) {
                // Geometric progression: 1.6 * (0.8 ^ reelIndex) * 4.0
                // Reel 0: 1.6 * 4.0 = 6.4
                // Reel 1: 1.28 * 4.0 = 5.12
                // Reel 2: 1.1 * 4.0 = 4.4
                if ( reelIndex === 0 ) {
                    return 1.6 * baseSpeedMultiplier;
                } else if ( reelIndex === 1 ) {
                    return 1.28 * baseSpeedMultiplier;
                } else {
                    return 1.1 * baseSpeedMultiplier; // Reel 2: fast but not as much as reel 1
                }
            }
            
            // Next 3 reels: normal and slow with geometric progression
            // Reel 3: 4.0x (normal), Reel 4: 3.4x, Reel 5: 2.88x
            // Geometric progression: 1.0 * (0.85 ^ (reelIndex - 3)) * 4.0
            // Reel 3: 1.0 * 4.0 = 4.0
            // Reel 4: 0.85 * 4.0 = 3.4
            // Reel 5: 0.72 * 4.0 = 2.88
            const relativeIndex = reelIndex - 3;
            return 1.0 * Math.pow( 0.85, relativeIndex ) * baseSpeedMultiplier;
        }

        /**
         * Applies turbo spin speed multiplier if turbo spin is active.
         */
        private applyTurboSpinSpeedMultiplier(): void {
            // Check if turbo spin is active
            if ( this.isTurboSpinActive() ) {
                const speedMultiplier = this.getTurboSpinSpeedMultiplier();
                this._speed *= speedMultiplier;
                
                // Also cap at max speed if needed (uses turbo max speed)
                const maxSpeed = this.getMaxSpeed();
                if ( maxSpeed > 0 ) {
                    this._speed = Math.min( this._speed, maxSpeed * speedMultiplier );
                }
            }
        }

        /**
         * Reduces the stop time for turbo spin to make reels stop faster.
         */
        private reduceTurboSpinStopTime(): void {
            // Check if turbo spin is active
            if ( this.isTurboSpinActive() && this._clock ) {
                // Reduce STOP phase time to 30% of original to make reels stop much faster
                const currentStopTime = this._clock.getPhaseTime( DefaultSymbolMatrixPhases.STOP );
                if ( currentStopTime > 0 ) {
                    const reducedStopTime = currentStopTime * 0.05;
                    // Use current mode (already set) by not specifying mode parameter
                    this._clock.setTimes( reducedStopTime, undefined, DefaultSymbolMatrixPhases.STOP );
                }
            }
        }
    }
}