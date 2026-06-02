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
    public applyParams(params: any): void {
      super.applyParams(params);

      this._messagesOnSymbolResolve = Zen.MessagePackage.fromJsonArray(
        params.messagesOnSymbolResolve
      );

      this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
        SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
        SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID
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
      let phaseData: SymbolMatrixPhaseEventData =
        new SymbolMatrixPhaseEventData(
          DefaultSymbolMatrixPhases.STOP,
          this._matrix,
          this._attachedCells
        );
      Zen.Message.postPriority(DefaultSymbolMatrixPhases.STOP, phaseData, this);
      Zen.Message.postPriority(SymbolMessages.ANIMATOR_COMPLETE, this);
      Zen.Message.postPriority(
        SymbolMessages.ANIMATOR_COMPLETE +
          ":" +
          this.attachedSymbolGroup?.groupIndex,
        this
      );

      // Perform bounce.
      this.bounce();
    }

    private postAnimatorCompleteMessages(): void {
      let phaseData: SymbolMatrixPhaseEventData =
        new SymbolMatrixPhaseEventData(
          DefaultSymbolMatrixPhases.STOP,
          this._matrix,
          this._attachedCells
        );
      Zen.Message.postPriority(DefaultSymbolMatrixPhases.STOP, phaseData, this);
      Zen.Message.postPriority(SymbolMessages.ANIMATOR_COMPLETE, this);
      Zen.Message.postPriority(
        SymbolMessages.ANIMATOR_COMPLETE +
          ":" +
          this.attachedSymbolGroup?.groupIndex,
        this
      );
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
      return (
        this.getDistanceSymbolIsOutsideCellBoundary(
          firstCell,
          firstCell.getBoundary(),
          considerBounce
        ) > 0
      );
    }

    /**
     * Performs the bounce animation sequence.
     */
    protected bounce(): void {
      // Check if turbo spin is active - get mode directly from matrix to ensure accuracy
      const currentMode = Zen.DataManager.getValue<string>( SymbolMatrixInputs.MODE, this._matrix?.name );
      const isTurboSpin = ( currentMode === Zen.SymbolMatrixModes.TURBO_SPIN ) || 
                          Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN );

      // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.bounce] Called for reel group:", this._attachedSymbolGroup?.groupIndex, 
                  //  "| Mode:", currentMode, "| Turbo detected:", isTurboSpin );

      // For turbo spin, completely skip bounce - snap symbols to final position immediately
      if ( isTurboSpin ) {
        // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.bounce] TURBO SPIN: Skipping bounce, snapping all symbols to final positions" );
        
        // Post BOUNCE_STARTED message even during turbo spin so maxways display can update
        Zen.Message.postPriority(
          SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED,
          this
        );
        
        // Snap all symbols to their final positions immediately
        for ( let i = 0; i < this._attachedCells.length; ++i ) {
          if ( this._resolvedSymbolIndices[i] === true ) {
            continue;
          }
          
          const symbol = this._attachedCells[i].getSymbol();
          symbol.transform.position.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
            this._attachedSymbolGroup.groupIndex,
            i
          );
          this.setLandAnimationState( symbol, this._attachedSymbolGroup.groupIndex );
          Zen.Message.postPackages( this._messagesOnSymbolResolve, this._attachedCells[i] );
        }
        
        this.onBounceComplete();
        return;
      }

      // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.bounce] Normal spin: Applying bounce" );

      // Post BOUNCE_STARTED
      Zen.Message.postPriority(
        SymbolMessages.ON_SYMBOL_GROUP_BOUNCE_STARTED,
        this
      );

      const hasBounce = this._config.bounce.duration > 0;

      for (let i = 0; i < this._attachedCells.length; ++i) {
        // Some symbols may have already been resolved in updateSymbolPositions, so skip those.
        if (this._resolvedSymbolIndices[i] === true) {
          continue;
        }

        this.handleSymbolBounce(i, hasBounce);
      }

      // Normally if there is a bounce then onBounceComplete() is tied to the completion of the final bounce tween.
      // If there isn't a bounce then that will never have been hooked up, so we call it here manually.
      if (!hasBounce) {
        this.onBounceComplete();
      }
    }

    private handleSymbolBounce(index: number, hasBounce: boolean): void {
      const symbol = this._attachedCells[index].getSymbol();
      if (hasBounce) {
        this.performSymbolBounce(index, symbol);
      } else {
        symbol.transform.position.y =
          this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
            this._attachedSymbolGroup.groupIndex,
            index
          );
        this.setLandAnimationState(symbol, this._attachedSymbolGroup.groupIndex);
      }
      Zen.Message.postPackages(
        this._messagesOnSymbolResolve,
        this._attachedCells[index]
      );
    }

    /**
     * Applies the provided positional delta to the symbols attached to this animator.
     * @param delta The delta to apply.
     */
    protected updateSymbolPositions(delta: Zen.Vector3): void {
      // This represents the index of the last attached cell which is not going to be shifted again.
      const maxResolvedCellIndex =
        this._attachedCells.length - this._numShiftsUntilStop;

      for (let i = 0; i < this._attachedCells.length; ++i) {
        this.updateSingleSymbolPosition(i, delta, maxResolvedCellIndex);
      }
    }

    private updateSingleSymbolPosition(
      i: number,
      delta: Zen.Vector3,
      maxResolvedCellIndex: number
    ): void {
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
      if (
        this._isStopping &&
        i >= this._numShiftsUntilStop &&
        i < maxResolvedCellIndex
      ) {
        // This is the within-column index that the symbol in this cell will end up at once all shifts complete.
        const targetIndex = i + this._numShiftsUntilStop;

        if (this._resolvedSymbolIndices[targetIndex] !== true) {
          symbolPosition.add(delta);

          // Use the target index to determine the y position which this symbol should end up at.
          const targetOffset =
            this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
              this._attachedSymbolGroup.groupIndex,
              targetIndex
            );

          // This means the symbols has reached its target offset for the first time and should halt its motion.
          if (symbolPosition.y >= targetOffset) {
            symbolPosition.y = targetOffset;
            this._resolvedSymbolIndices[targetIndex] = true;

            // Since the symbol has reached the target offset, it is "landed", so perform the bounce now.
            // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.updateSingleSymbolPosition] Symbol landed during update loop - reel:", 
                        //  this._attachedSymbolGroup?.groupIndex, "symbol index:", targetIndex, "calling performSymbolBounce" );
            this.performSymbolBounce(targetIndex, symbol);
            Zen.Message.postPackages(
              this._messagesOnSymbolResolve,
              this._attachedCells[i]
            );
          }
        }
      } else {
        symbolPosition.add(delta);
      }
    }

    /**
     * Returns the position symbols in the given cell should be at when resolved.
     */
    protected getCellSymbolPosition(cell: ISymbolMatrixCell): Vector3 {
      const targetLocation = cell.position.clone();
      const cellLocation = this._matrix.defaultProjector.unproject3d(
        cell.index,
        true
      );

      targetLocation.y =
        this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
          cellLocation.x,
          cellLocation.y
        );
      return targetLocation;
    }

    /**
     * Updates the internal variable representing the number of shifts to be performed before coming to a stop.
     *
     * This accounts for how tall symbols are in this column compared to the default symbol/cell size of the target matrix, performing
     * more or less shifts and/or adjusting its speed to ensure the animator stops at the expected time regardless of its group's height.
     */
    protected updateNumShiftsUntilStop(): void {
      if (this._hasAdjustedStopSpeed) {
        return;
      }

      this._hasAdjustedStopSpeed = true;
      super.updateNumShiftsUntilStop();

      const additionalShiftOffset = this.calculateAdditionalShiftOffset();
      const remainingDistanceOnThisShift =
        this.calculateRemainingDistanceOnThisShift(additionalShiftOffset);

      const numberOfSymbolsLanding =
        this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup()[
          this._attachedSymbolGroup.groupIndex
        ];
      const numberOfUnneededShifts =
        this._matrix.size.y - numberOfSymbolsLanding;

      const standardTotalDistanceOfRemainingShifts =
        remainingDistanceOnThisShift +
        (this._numShiftsUntilStop - 1) *
          (this._matrix.defaultCellConfig.size.y + additionalShiftOffset);

      // Now, adjust the number of shifts based on the number of symbols landing in this reel.
      this._numShiftsUntilStop = Math.max(
        this._numShiftsUntilStop - numberOfUnneededShifts,
        numberOfSymbolsLanding
      );

      // Finally, calculate the pixel distance we'll actually be shifting based on this reel's symbol count on this spin
      // and how many shifts we actually are going to perform.
      const pixelHeightOfSymbolsInGroup =
        this._dynamicSymbolSizeCalculator.getHeightOfSymbolsInGroupByIndex(
          this._attachedSymbolGroup.groupIndex
        );
      const distanceOfEachSubsequentShift =
        pixelHeightOfSymbolsInGroup + additionalShiftOffset;
      const totalDistanceToActuallyShift =
        remainingDistanceOnThisShift +
        (this._numShiftsUntilStop - 1) * distanceOfEachSubsequentShift;

      // Use all data gathered to adjust the speed.
      this._speed *=
        totalDistanceToActuallyShift / standardTotalDistanceOfRemainingShifts;
    }

    private calculateAdditionalShiftOffset(): number {
      const dynamicShiftModifiers = this._matrix
        .getAllModifiers()
        .filter(
          (m) => m instanceof SymbolMatrixDynamicSymbolSizeShiftModifier
        ) as SymbolMatrixDynamicSymbolSizeShiftModifier[];

      if (dynamicShiftModifiers.length > 0) {
        const lastModifier = dynamicShiftModifiers.slice(-1)[0];
        const shiftOffset = lastModifier.additionalOffsetForShiftedSymbols
          .multiplyScalar(-1)
          .multiply(this.direction);
        return shiftOffset.y;
      }
      return 0;
    }

    private calculateRemainingDistanceOnThisShift(
      additionalShiftOffset: number
    ): number {
      const firstCell = this.getEdgeCells()[0];
      const distanceTopCellIsOutsideBorder =
        this.getDistanceSymbolIsOutsideCellBoundary(
          firstCell,
          firstCell.getBoundary(),
          false
        );
      return Math.abs(distanceTopCellIsOutsideBorder);
    }

    /**
     * Performs a bounce against a given symbol.
     * @param index The target index of the cell this symbol will end up in.
     * @param symbol The symbol to bounce.
     */
    private performSymbolBounce(
      index: number,
      symbol: Zen.Slots.IDisplaySymbol
    ): void {
      // Check if turbo spin is active - get mode directly from matrix to ensure accuracy
      const currentMode = Zen.DataManager.getValue<string>( SymbolMatrixInputs.MODE, this._matrix?.name );
      const isTurboSpin = ( currentMode === Zen.SymbolMatrixModes.TURBO_SPIN ) || 
                          Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN );

      // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.performSymbolBounce] Called for reel:", 
                  //  this._attachedSymbolGroup?.groupIndex, "symbol index:", index, 
                  //  "| Mode:", currentMode, "| Turbo detected:", isTurboSpin );

      // For turbo spin, skip bounce tween and just set symbol to final position
      if ( isTurboSpin ) {
        // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.performSymbolBounce] TURBO SPIN: Skipping bounce for symbol index", index );
        symbol.transform.position.y = this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
          this._attachedSymbolGroup.groupIndex,
          index
        );
        this.setLandAnimationState(symbol, this._attachedSymbolGroup.groupIndex);
        return;
      }

      // console.log( "[SymbolMatrixDynamicSymbolSizeSpinAnimator.performSymbolBounce] Normal spin: Applying bounce for symbol index", index );

      if (this._config.bounce.duration > 0) {
        symbol.transform.position.y =
          this._dynamicSymbolSizeCalculator.getTargetOffsetForSymbol(
            this._attachedSymbolGroup.groupIndex,
            index
          );

        const targetBouncePosition = Vector3.add(
          symbol.transform.position,
          Vector3.multiply(this._config.bounce.distance, this.direction)
        );
        const onComplete =
          index === 0 ? this.onBounceComplete.bind(this) : undefined;

        // Animate bounce
        Zen.Tween.to(
          symbol.transform.position,
          this._config.bounce.duration,
          targetBouncePosition.getObjectWithComponents(),
          {
            ease: Zen.Interpolate.InterpolateMap[this._config.bounce.ease],
            bounce: true,
          }
        ).onComplete(onComplete);
      }

      this.setLandAnimationState(symbol, this._attachedSymbolGroup.groupIndex);
    }

    /**
     * Sets the appropriate land animation state, using height-based states for symbols that have them configured.
     * @param symbol The symbol to set the animation state for.
     * @param columnIndex The column index for determining reel height.
     */
    private setLandAnimationState(symbol: Zen.Slots.IDisplaySymbol, columnIndex: number): void {
      // Keep existing height state if already applied; otherwise use default land.
      const currentState = symbol.getAnimationState();
      const heightStateMatch = currentState.match(/^Height([2-8])$/);
      const stateToApply = heightStateMatch ? currentState : SymbolAnimationStates.LAND;
      symbol.setAnimationState(stateToApply);
    }
  }
}
