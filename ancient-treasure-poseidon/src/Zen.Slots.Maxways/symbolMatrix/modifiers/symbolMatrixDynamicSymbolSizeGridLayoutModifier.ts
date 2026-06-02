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
      let cachedGroupHeights =
        this._dynamicSymbolSizeCalculator.getCurrentHeightByGroup() ?? [];
      while (cachedGroupHeights.length < this._numberOfReels) {
        cachedGroupHeights.push(0);
      }

      if (Zen.Utilities.exists(symbolList) && symbolList.length > 0) {
        const stride = this._matrix.size.y;
        const serverDerivedHeights: number[] = [];
        for (let c = 0; c < this._numberOfReels; c++) {
          const colStart = c * stride;
          let validCount = 0;
          for (let j = 0; j < stride; j++) {
            if (Zen.Utilities.exists(symbolList[colStart + j])) {
              validCount++;
            }
          }
          serverDerivedHeights.push(validCount);
        }
        for (let c = 0; c < this._numberOfReels; c++) {
          if (cachedGroupHeights[c] !== serverDerivedHeights[c]) {
            cachedGroupHeights[c] = serverDerivedHeights[c];
          }
        }
      }

      for (let reelIndex = 0; reelIndex < this._numberOfReels; reelIndex++) {
        this.updateAnimatorTargets(reelIndex, reelStops, symbolList);
      }
    }

    private updateAnimatorTargets(
      reelIndex: number,
      reelStops: number[],
      symbolList: string[]
    ): void {
      const animatorName: string =
        this._modifierConfig.animatorNamePrefix + reelIndex;
      const animator: BaseSymbolMatrixAnimator = this._matrix.getAnimator(
        animatorName
      ) as BaseSymbolMatrixAnimator;

      // Skip if we can't find this animator.
      if (animator === undefined) return;

      // Get the spin result and reel set model.
      const reelSet: SymbolMatrixReelSetModel =
        this._matrix.getModel<SymbolMatrixReelSetModel>(
          SymbolMatrixModelTypes.REELSET
        );

      // Determine position for getting resultant symbols.
      const startPosition: number = reelStops[reelIndex];

      // Set the resultant symbols and reel positions on the animator.
      // TODO: This should instead be pulling from the spin result symbol list, not the reel sets.
      animator.resultSymbols = reelSet.getSymbolsAt(
        reelIndex,
        startPosition,
        this._matrix.paddedSize.y
      );
      animator.resultPosition = reelStops[reelIndex];

      if (Zen.Utilities.exists(symbolList) && symbolList.length > 0) {
        const stride = this._matrix.size.y;
        const columnStart = reelIndex * stride;
        const columnSlice = symbolList.slice(
          columnStart,
          columnStart + stride
        );
        const validServerSymbols = columnSlice.filter((sym) =>
          Zen.Utilities.exists(sym)
        );
        for (
          let j = 0;
          j < validServerSymbols.length &&
          this._matrix.padding.y + j < animator.resultSymbols.length;
          j++
        ) {
          animator.resultSymbols[this._matrix.padding.y + j] =
            validServerSymbols[j];
        }
      }

      // default the symbol meta data to be empties.
      // Modifiers along the way may use this to add needed data to landing symbols.
      // I.E. Keeping Jumbos blocks from being split
      animator.resultSymbolMetaData = [];
      for (const result of animator.resultSymbols) {
        animator.resultSymbolMetaData.push(undefined);
      }
    }
  }
}
