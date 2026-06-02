/// <reference path="symbolMatrixSpinAnimator.ts" />

module Zen.Slots {

    /**
     * Symbol matrix animator to perform nudging.
     */
    export class SymbolMatrixNudgeAnimator extends SymbolMatrixSpinAnimator {
        /**
         * Set to true at the start of the nudge; false at the end.
         */
        private _isNudging: boolean = false;

        /**
         * The number of cell spaces to nudge through. Can be either
         * positive or negative depending on the direction.
         */
        private _nudgeDelta: number;

        /**
         * The total displacement between the start and finish of nudge.
         */
        private _nudgeDisplacement: Vector3 = Vector3.zero;

        /**
         * The total displacement for the reel to nudge before a shift
         * occurs.
         */
        private _shiftDisplacement: Vector3 = Vector3.zero;

        /**
         * The current offset which is compared against _shiftDisplacement
         * to determine if a shift can occur.
         */
        private _shiftOffset: Zen.Vector3 = Zen.Vector3.zero;

        /**
         * Elapsed time since the start of the nudge.
         */
        private _timeElapsed: number = 0;

        /**
         * The total nudging time in seconds.
         */
        private _nudgeTime: number = 0;

        /**
         * If true, nudge direction is negative.
         */
        private _directionIsNegative: boolean = false;

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._nudgeDelta = params.nudgeDelta;
            this._nudgeTime = params.config.nudgeTime;
        }

        /**
         * Called to initiate nudging. 
         * @param timings 
         */
        public start(): void {
            const startIndex = ( this._nudgeDelta > 0 ) ? 0 : this.attachedCells.length - 1;
            const endIndex = startIndex + this._nudgeDelta;

            // Setting the start and end positions.
            const startPosition = this.attachedCells[startIndex].getSymbol().transform.position;
            const endPosition = this.attachedCells[endIndex].getSymbol().transform.position;

            // Set nudge displacement based on start and end position.
            this._nudgeDisplacement = Vector3.subtract( endPosition, startPosition );

            // If displacement is negative, negate the direction.
            if ( this._nudgeDisplacement.x < 0 ||
                this._nudgeDisplacement.y < 0 ||
                this._nudgeDisplacement.z < 0 ) {
                this.direction.multiplyScalar( -1 );
                this._directionIsNegative = true;
            }

            // Caluculate shift displacement.
            const shiftStart = this._attachedCells[this._directionIsNegative ? 1 : 0].getSymbol().transform.position;
            const shiftEnd = this._attachedCells[this._directionIsNegative ? 0 : 1].getSymbol().transform.position;
            this._shiftDisplacement = Vector3.subtract( shiftEnd, shiftStart );

            // Start nudging.
            this._isNudging = true;
        }

        /**
         * Called every frame. 
         * @param deltaTime the delta time between this frame and the previous. 
         */
        public update( deltaTime: number ): void {
            if ( this._isNudging ) {

                // Update timer.
                this._timeElapsed += deltaTime;

                if ( this._timeElapsed < this._nudgeTime ) {

                    // Perform linear interpolation for consistent updating.
                    let nudgeOffset: Zen.Vector3 = Vector3.zero.lerp( this._nudgeDisplacement, this._timeElapsed / this._nudgeTime );

                    // Calculate offset delta
                    const prevOffset: Vector3 = this._offset.clone();
                    this._offset = nudgeOffset;
                    const offsetDelta = Vector3.subtract( this._offset, prevOffset );

                    // Adding offset delta to current shift offset.
                    this._shiftOffset.add( offsetDelta );

                    // Updating symbol positions with the delta of new offset and previous offset.
                    this.updateSymbolPositions( offsetDelta );

                } else {

                    // Calculate the remaining offset and update the symbol positions prior to completing the nudge.
                    const remainder = Vector3.subtract( this._nudgeDisplacement, this._offset );
                    this._offset.add( remainder );

                    // Adding remainder to current shift offset.
                    const shiftRemainder = Vector3.subtract( this._shiftDisplacement, this._shiftOffset );
                    this._shiftOffset.add( shiftRemainder );

                    this.updateSymbolPositions( remainder );

                    // Stop nudging.
                    this._isNudging = false;
                }

                if ( this.canShift() ) {
                    const cell = this.getEdgeCells()[this._directionIsNegative ? 1 : 0];
                    const symbol = this.resultSymbols[this._directionIsNegative ? this.resultSymbols.length - 1 : 0];

                    // Perform SHIFT operation
                    this._matrix.operate( SymbolMatrixOperations.SHIFT, {
                        index: this._attachedSymbolGroup.groupIndex,
                        delta: this.direction,
                        animator: this
                    } );

                    // Perform REPLACE_SYMBOL operation
                    this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                        cells: [cell],
                        symbols: [symbol],
                        reelStripIndex: this._attachedSymbolGroup.groupIndex,
                    } );

                    // Perform POST_SHIFT operation
                    this._matrix.operate( SymbolMatrixOperations.POST_SHIFT, {
                        index: this._attachedSymbolGroup.groupIndex,
                        delta: this.direction,
                        animator: this
                    } );
                }

                if ( this._isNudging === false ) {
                    this.onComplete.emit( this );
                }
            }
        }

        /**
         * Used to determine if the animator has exceeded the boundary by which
         * it can perform symbol matrix SHIFT/REPLACE_SYMBOL operations.
         * @returns boolean
         */
        protected canShift(): boolean {
            let shift: boolean = false;
            const displacement = Vector3.subtract( this._shiftDisplacement, this._shiftOffset );

            if ( this.direction.y !== 0 ) {
                if ( this._directionIsNegative ) {
                    if ( displacement.y >= 0 ) {
                        shift = true;
                    }
                } else {
                    if ( displacement.y <= 0 ) {
                        shift = true;
                    }
                }
            }

            // Resetting the offset while including any leftover displacement.
            if ( shift ) {
                this._shiftOffset = Vector3.zero.subtract( displacement );
            }

            return shift;
        }
    }
}