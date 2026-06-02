module Zen.Slots {

    /**
     * A SymbolMatrix animator that performs traditional spinning mechanics.
     */
    export class SymbolMatrixDynamicSymbolSizeSpinAnimator extends SymbolMatrixSpinAnimator {

        private _hasAdjustedStopSpeed: boolean = false;

        private _resolvedSymbolIndices: boolean[] = [];

        private _messagesOnSymbolResolve: Zen.MessagePackage[];

        /**
         * The calculator which provides information about the dynamic symbol sizes based on the current spin result.
         */
        protected _dynamicSymbolSizeCalculator: Zen.Slots.SymbolMatrixDynamicSymbolSizeGridCalculator;

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._messagesOnSymbolResolve = Zen.MessagePackage.fromJsonArray( params.messagesOnSymbolResolve );

            this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
                SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
                SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID,
            );
        }

        /**
         * Called automatically when all shifts have been completed to ensure the reel is in a resolved state.
         * When called manually, a hard stop will immediately occur.
         */
        public complete(): void {
            this._isSpinning = false;
            this._isStopping = false;
            this._isStopped = true;

            // Once stopped no longer handle spin mode changes
            this.unregisterAllSubscriptions();

            // Send out phase data for the stopped animator.
            let phaseData: SymbolMatrixPhaseEventData = new SymbolMatrixPhaseEventData( DefaultSymbolMatrixPhases.STOP, this._matrix, this._attachedCells );
            Zen.Message.postPriority( DefaultSymbolMatrixPhases.STOP, phaseData, this );
            Zen.Message.postPriority( SymbolMessages.ANIMATOR_COMPLETE, this );
            Zen.Message.postPriority( SymbolMessages.ANIMATOR_COMPLETE + ":" + this.attachedSymbolGroup?.groupIndex, this );

            // Perform bounce.
            this.bounce();
        }

        /**
         * Called to determine if the reel can perform a shift on this update.
         * True if the top symbol has exited its cell's boundary.
         * @returns Whether this animator should perform a shift on this update.
         */
        protected canShift(): boolean {

            // On our final shift before bouncing, we want to allow our symbol to exceed beyond the boundary by our configured
            // bounce distance. This results in much nicer looking, natural bounces.
            const isFinalShift = this._isStopping && this._numShiftsUntilStop === 1;
            const considerBounce = isFinalShift;

            const firstCell = this.getEdgeCells()[0];
            return this.getDistanceSymbolIsOutsideCellBoundary( firstCell, firstCell.getBoundary(), considerBounce ) > 0;
        }

        /**
         * Performs the bounce animation sequence.
         */
        protected bounce(): void {

            // Post BOUNCE_STARTED
            Zen.Message.postPriority( SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED, this );

            const hasBounce = ( this._config.bounce.duration > 0 );

            for ( let i = 0; i < this._attachedCells.length; ++i ) {

                // Some symbols may have already been resolved in updateSymbolPositions, so skip those.
                if ( this._resolvedSymbolIndices[i] === true ) {
                    continue;
                }

                const symbol = this._attachedCells[i].getSymbol();

                if ( hasBounce ) {
                    this.performSymbolBounce( i, symbol );
                } else {
                    symbol.transform.position.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( this._attachedSymbolGroup.groupIndex, i );
                    symbol.setAnimationState( SymbolAnimationStates.LAND );
                }

                Zen.Message.postPackages( this._messagesOnSymbolResolve, this._attachedCells[i] );
            }

            // Normally if there is a bounce then onBounceComplete() is tied to the completion of the final bounce tween.
            // If there isn't a bounce then that will never have been hooked up, so we call it here manually.
            if ( !hasBounce ) {
                this.onBounceComplete();
            }
        }

        /**
         * Applies the provided positional delta to the symbols attached to this animator.
         * @param delta The delta to apply.
         */
        protected updateSymbolPositions( delta: Zen.Vector3 ): void {

            // This represents the index of the last attached cell which is not going to be shifted again.
            const maxResolvedCellIndex = ( this._attachedCells.length - this._numShiftsUntilStop );

            for ( let i = 0; i < this._attachedCells.length; ++i ) {
                const symbol = this._attachedCells[i].getSymbol();
                const symbolPosition = symbol.transform.position;

                /**
                 * This condition captures cells which are effectively "resolved"; they contain symbols that don't need to shift again and which won't
                 * contain symbols remaining to be shifted. In those cases, we want to determine where that symbol should *end up*
                 * being displayed upon spin resolution and ensure it doesn't visually shift past that during spin steps.
                 * 
                 * This could happen due to things like the additional shift offsets in the {@link SymbolMatrixDynamicSymbolSizeShiftModifier}. If we
                 * don't account for those gaps symbols would resolve with spaces between them due to the offsets. This ensures the symbols visually
                 * resolve in their correct target location even while others are still visually shifting.
                 */
                if ( this._isStopping && i >= this._numShiftsUntilStop && i < maxResolvedCellIndex ) {

                    // This is the within-column index that the symbol in this cell will end up at once all shifts complete.
                    const targetIndex = ( i + this._numShiftsUntilStop );

                    if ( this._resolvedSymbolIndices[targetIndex] !== true ) {
                        symbolPosition.add( delta );

                        // Use the target index to determine the y position which this symbol should end up at.
                        const targetOffset = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( this._attachedSymbolGroup.groupIndex, targetIndex );

                        // This means the symbols has reached its target offset for the first time and should halt its motion.
                        if ( symbolPosition.y >= targetOffset ) {
                            symbolPosition.y = targetOffset;
                            this._resolvedSymbolIndices[targetIndex] = true;

                            // Since the symbol has reached the target offset, it is "landed", so perform the bounce now.
                            this.performSymbolBounce( targetIndex, symbol );
                            Zen.Message.postPackages( this._messagesOnSymbolResolve, this._attachedCells[i] );
                        }
                    }
                } else {
                    symbolPosition.add( delta );
                }
            }
        }

        /**
         * Returns the position symbols in the given cell should be at when resolved.
         */
        protected getCellSymbolPosition( cell: ISymbolMatrixCell ): Vector3 {
            const targetLocation = cell.position.clone();
            const cellLocation = this._matrix.defaultProjector.unproject3d( cell.index, true );

            targetLocation.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( cellLocation.x, cellLocation.y );
            return targetLocation;
        }

        /**
         * Updates the internal variable representing the number of shifts to be performed before coming to a stop.
         * 
         * This accounts for how tall symbols are in this column compared to the default symbol/cell size of the target matrix, performing
         * more or less shifts and/or adjusting its speed to ensure the animator stops at the expected time regardless of its group's height.
         */
        protected updateNumShiftsUntilStop(): void {
            if ( this._hasAdjustedStopSpeed ) {
                return;
            }

            this._hasAdjustedStopSpeed = true;
            super.updateNumShiftsUntilStop();

            // If there is a dynamic shift modifier, it may have additional offset configured for shifted symbols.
            // We want to account for that additional shift distance when calculating the overall shift distance left.
            const dynamicShiftModifiers = this._matrix.getAllModifiers().filter(
                ( m ) => m instanceof SymbolMatrixDynamicSymbolSizeShiftModifier
            ) as SymbolMatrixDynamicSymbolSizeShiftModifier[];

            let additionalShiftOffset = 0;
            if ( dynamicShiftModifiers.length > 0 ) {
                const lastModifier = dynamicShiftModifiers.slice( -1 )[0];
                const shiftOffset = lastModifier.additionalOffsetForShiftedSymbols.multiplyScalar( -1 ).multiply( this.direction );
                additionalShiftOffset = shiftOffset.y;
            }

            // Get the distance remaining on the current, active shift being performed.
            // The shifting symbol is likely of a different size than what this column will contain when the spin resolves.
            const firstCell = this.getEdgeCells()[0];
            const distanceTopCellIsOutsideBorder = this.getDistanceSymbolIsOutsideCellBoundary( firstCell, firstCell.getBoundary(), false );
            const remainingDistanceOnThisShift = Math.abs( distanceTopCellIsOutsideBorder );

            // By default the number of shifts are based on the matrix height, which is for a symbol group with the max number of symbols.
            // We want to reduce the number of shifts needed for larger height symbols so the spins don't take abnormally long.
            const numberOfSymbolsLanding = this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup()[this._attachedSymbolGroup.groupIndex];
            const numberOfUnneededShifts = ( this._matrix.size.y - numberOfSymbolsLanding );

            // Determine the pixel distance that the animator would normally cover in its remaining shifts.
            const standardTotalDistanceOfRemainingShifts = (
                remainingDistanceOnThisShift +
                ( ( this._numShiftsUntilStop - 1 ) * ( this._matrix.defaultCellConfig.size.y + additionalShiftOffset ) )
            );

            // Now, adjust the number of shifts based on the number of symbols landing in this reel.
            this._numShiftsUntilStop = Math.max( this._numShiftsUntilStop - numberOfUnneededShifts, numberOfSymbolsLanding );

            // Finally, calculate the pixel distance we'll actually be shifting based on this reel's symbol count on this spin
            // and how many shifts we actually are going to perform.
            const pixelHeightOfSymbolsInGroup = this._dynamicSymbolSizeCalculator.getHeightOfSymbolsInGroupByIndex( this._attachedSymbolGroup.groupIndex );
            const distanceOfEachSubsequentShift = ( pixelHeightOfSymbolsInGroup + additionalShiftOffset );
            const totalDistanceToActuallyShift = remainingDistanceOnThisShift + ( ( this._numShiftsUntilStop - 1 ) * distanceOfEachSubsequentShift );

            // Use all data gathered to adjust the speed.
            this._speed *= ( totalDistanceToActuallyShift / standardTotalDistanceOfRemainingShifts );
        }

        /**
         * Performs a bounce against a given symbol.
         * @param index The target index of the cell this symbol will end up in.
         * @param symbol The symbol to bounce.
         */
        private performSymbolBounce( index: number, symbol: Zen.Slots.IDisplaySymbol ): void {
            if ( this._config.bounce.duration > 0 ) {
                symbol.transform.position.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol( this._attachedSymbolGroup.groupIndex, index );

                const targetBouncePosition = Vector3.add( symbol.transform.position, Vector3.multiply( this._config.bounce.distance, this.direction ) );
                const onComplete = ( index === 0 ) ? this.onBounceComplete.bind( this ) : undefined;

                // Animate bounce
                Zen.Tween.to(
                    symbol.transform.position,
                    this._config.bounce.duration,
                    targetBouncePosition.getObjectWithComponents(),
                    { ease: Zen.Interpolate.InterpolateMap[this._config.bounce.ease], bounce: true }
                ).onComplete( onComplete );
            }

            symbol.setAnimationState( SymbolAnimationStates.LAND );
        }
    }
}
