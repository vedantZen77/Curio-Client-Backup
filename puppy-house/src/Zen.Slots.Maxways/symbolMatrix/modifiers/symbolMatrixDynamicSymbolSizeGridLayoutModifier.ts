module Zen.Slots {
  /**
   * A SymbolMatrix modifier which lays out each cell in a configurable grid-like
   * configuration.
   */
  export class SymbolMatrixDynamicSymbolSizeGridLayoutModifier extends SymbolMatrixGridLayoutModifier {
    /**
     * The calculator which provides information about dynamic symbol sizes based on the current spin result.
     */
    protected _dynamicSymbolSizeCalculator: Zen.Slots.SymbolMatrixDynamicSymbolSizeGridCalculator;

    /**
     * Initializes this modifier.
     * @param matrix The matrix this modifier will operate on.
     */
    public initialize(matrix: ISymbolMatrix): void {
      super.initialize(matrix);

      this._dynamicSymbolSizeCalculator = this._matrix.getCalculator(
        SymbolMatrixCalculatorCategories.DYNAMIC_SYMBOL_SIZE,
        SymbolMatrixDynamicSymbolSizeCalculatorTypes.GRID
      );
    }

    /**
     * Restores this symbol matrix from the reel strips.
     * @param params The parameters passed by the operation. Nothing needed here.
     */
    protected restoreMatrix(params: any): void {
      const model = this._matrix.getModel<SymbolMatrixSymbolGridModel>(
        SymbolMatrixModelTypes.GRID
      );
      for (let x = 0; x < this._numberOfReels; x++) {
        const symbolHeight =
          this._dynamicSymbolSizeCalculator.getHeightOfSymbolsInGroupByIndex(x);
        for (let y = 0; y < this._fullReelLength; y++) {
          this.restoreCellSymbol(x, y, symbolHeight, model);
        }
      }
    }

    private restoreCellSymbol(
      x: number,
      y: number,
      symbolHeight: number,
      model: SymbolMatrixSymbolGridModel
    ): void {
      let cell = this._matrix.getCellAt2d(x, y, true);
      let symbol = cell.getSymbol();
      let symbolName = model.getSymbolAt(x, -this._matrix.padding.y + y);
      if (Zen.Utilities.exists(symbolName)) {
        this._matrix.operate(SymbolMatrixOperations.REPLACE_SYMBOL, {
          cells: [cell],
          symbols: [symbolName],
          reelStripIndex: x,
        });
      }
      symbol.transform.position.y = (y - 1) * symbolHeight;
    }

    /**
     * Update the matrix animators' resultant symbols based on the land targets from the spin result.
     * @param params The parameters passed by the operation. Nothing needed here.
     */
    protected updateReelTargets(
      params: ISymbolMatrixUpdateReelTargetsOperationParams
    ) {
      const { reelStops, symbolList } = params;

      const cachedGroupHeights: number[] =
        this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup() || [];

      // Defensive guard: ensure downstream loops always have a slot per reel.
      for ( let r = cachedGroupHeights.length; r < this._numberOfReels; r++ ) {
        cachedGroupHeights[r] = 0;
      }

      if ( symbolList !== undefined && symbolList.length > 0 ) {
        const stride: number = this._matrix.size.y;
        const serverDerivedHeights: number[] = [];

        for ( let r = 0; r < this._numberOfReels; r++ ) {
          const colStart: number = r * stride;
          let validCount: number = 0;
          for ( let j = 0; j < stride; j++ ) {
            if ( Zen.Utilities.exists( symbolList[colStart + j] ) ) {
              validCount++;
            }
          }
          serverDerivedHeights.push( validCount );
        }

        // HACK/FIX: Mutating the DataManager's cached REEL_HEIGHTS array in-place by reference so downstream Maxways consumers calculate cell sizes correctly for Buy Feature spins.
        // MaxwaysDataProvider may not have updated REEL_HEIGHTS for this spin
        // (e.g. REQUEST_PURCHASE is not in its supported response types).
        // Since getCurrentHeightByGroup() returns a reference to the provider's
        // internal array, mutating it in-place propagates the correct heights to
        // all downstream consumers (cell sizing, positioning, dynamic cell size).
        const mismatch: boolean = cachedGroupHeights.some( ( h, i ) => h !== serverDerivedHeights[i] );
        if ( mismatch ) {
          for ( let r = 0; r < this._numberOfReels; r++ ) {
            cachedGroupHeights[r] = serverDerivedHeights[r];
          }
        }
      }

      // Loop through animators.
      for (let reelIndex = 0; reelIndex < this._numberOfReels; reelIndex++) {
        this.updateAnimatorTargets(
          reelIndex,
          reelStops,
          symbolList,
          cachedGroupHeights
        );
      }
    }

    private updateAnimatorTargets(
      reelIndex: number,
      reelStops: number[],
      symbolList: string[],
      groupHeights: number[]
    ): void {
      const animatorName: string =
        this._modifierConfig.animatorNamePrefix + reelIndex;
      const animator: BaseSymbolMatrixAnimator = this._matrix.getAnimator(
        animatorName
      ) as BaseSymbolMatrixAnimator;

      if (animator === undefined) return;

      const reelSet: SymbolMatrixReelSetModel =
        this._matrix.getModel<SymbolMatrixReelSetModel>(
          SymbolMatrixModelTypes.REELSET
        );

      const startPosition: number = reelStops[reelIndex];
      animator.resultSymbols = reelSet.getSymbolsAt(
        reelIndex,
        startPosition,
        this._matrix.paddedSize.y
      );
      animator.resultPosition = reelStops[reelIndex];

      if ( symbolList !== undefined && symbolList.length > 0 ) {
        const stride: number = this._matrix.size.y;
        const columnStart: number = reelIndex * stride;
        const serverColumnRaw: string[] = symbolList.slice( columnStart, columnStart + stride );
        const validServerSymbols: string[] = serverColumnRaw.filter( ( s ) => Zen.Utilities.exists( s ) );

        for ( let j = 0; j < validServerSymbols.length; j++ ) {
          const dstIdx: number = this._matrix.padding.y + j;
          if ( dstIdx >= animator.resultSymbols.length ) {
            break;
          }
          animator.resultSymbols[dstIdx] = validServerSymbols[j];
        }
      }

      animator.resultSymbolMetaData = [];
      for (const result of animator.resultSymbols) {
        animator.resultSymbolMetaData.push(undefined);
      }
    }
  }
}
