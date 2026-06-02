module Zen.Slots {
  /**
   * Configuration interface for a SymbolMatrixGridLayoutModifier.
   */
  interface ISymbolMatrixSpinSpeedAnimationStateModifierConfig extends IBaseSymbolMatrixModifierConfig {
    /**
     * Configuration entries. Each entry represents a minimum and maximum speed
     * where an animation state will be applied.
     */
    entries: ISymbolMatrixSpinSpeedAnimationStateModifierEntryConfig[];
  }

  /**
   * Configuration interface for a SymbolMatrixGridLayoutModifier.
   */
  interface ISymbolMatrixSpinSpeedAnimationStateModifierEntryConfig extends IBaseSymbolMatrixModifierConfig {
    /**
     * Axis direction to check speed against.
     */
    axis: string;

    /**
     * Minimum speed which this configured entry will be applied against.
     * If undefined, will always be accepted.
     */
    minSpeed: number | undefined;

    /**
     * Maximum speed which this configured entry will be applied against.
     * If undefined, will always be accepted.
     */
    maxSpeed: number | undefined;

    /**
     * Animation state to apply if within the configured min and max speeds.
     */
    animationState: string | IDynamicConfigValueDefinition<string>;

    /**
     * If true, all symbols will be blurred instead of only newly entered symbols.
     */
    allSymbols: boolean;
  }

  /**
   * A modifier which will adjust a symbol's animation state depending on the controlling
   * animator's speed.
   */
  export class SymbolMatrixSpinSpeedAnimationStateModifier extends BaseSymbolMatrixModifier {
    private _config: ISymbolMatrixSpinSpeedAnimationStateModifierConfig;
    // tslint:disable-next-line
    private _animationStates: Array<DynamicConfigValue<string>>;

    /**
     * Creates a SymbolMatrixSpeedAnimationStateModifier instance.
     */
    public constructor() {
      super();
    }

    /**
     * Destroys this instance.
     */
    public destroy(): void {
      this._matrix.removeOperationListener(
        SymbolMatrixOperations.POST_SHIFT,
        this.onShift.bind(this),
      );
      this._modifierConfig = undefined;
      super.destroy();
    }

    /**
     * Factory product type.
     */
    public get type(): string {
      return SymbolMatrixModifierTypes.SPIN_SPEED_ANIMATION_STATE;
    }

    /**
     * Applies factory product params.
     * @param params
     */
    public applyParams(params: any): void {
      // Clone the params because we'll be modifiying it below
      super.applyParams(ObjectUtilities.clone(params));
      this._config = this
        ._modifierConfig as ISymbolMatrixSpinSpeedAnimationStateModifierConfig;

      this._animationStates = [];
      for (
        let entryIndex = 0;
        entryIndex < this._config.entries.length;
        ++entryIndex
      ) {
        this._animationStates[entryIndex] = new DynamicConfigValue<string>(
          this._config.entries[entryIndex].animationState,
        );
      }
    }

    /**
     * Initializes this modifier.
     * @param matrix
     */
    public initialize(matrix: ISymbolMatrix): void {
      super.initialize(matrix);

      // Add operation listeners
      this._matrix.addOperationListener(
        SymbolMatrixOperations.POST_SHIFT,
        this.onShift.bind(this),
      );
    }

    /**
     * Performs this modifiers layout operation.
     * @param params The parameters describing the shift which has occurred.
     */
    private onShift(params: any): void {
      if (
        !params.animator ||
        !(params.animator instanceof SymbolMatrixSpinAnimator)
      ) {
        return;
      }

      const animator = params.animator as SymbolMatrixSpinAnimator;

      // Check if turbo spin is active - if so, skip blur animation
      const spinModesModel = this._matrix.getModel<SymbolMatrixSpinModesModel>(
        SymbolMatrixModelTypes.MODES,
      );
      const isTurboSpin =
        spinModesModel && spinModesModel.mode === SymbolMatrixModes.TURBO_SPIN;
      const columnIndex = animator.attachedSymbolGroup?.groupIndex ?? -1;
      const isFinalStoppingShift =
        animator.isStopping && animator.numShiftsUntilStop === 0;

      for (
        let entryIndex = 0;
        entryIndex < this._config.entries.length;
        ++entryIndex
      ) {
        const entry = this._config.entries[entryIndex];

        // Skip blur animation state if turbo spin is active
        if (isTurboSpin) {
          const animationState =
            this._animationStates[entryIndex].getValue(null);
          if (
            animationState === SymbolAnimationStates.VBLUR ||
            animationState === SymbolAnimationStates.HBLUR
          ) {
            continue;
          }
        }

        const configuredSpeed =
          entry.axis === "x" ? animator.velocity.x : animator.velocity.y;
        const absoluteSpeed = Math.abs(configuredSpeed);
        const minInBounds =
          entry.minSpeed === undefined || absoluteSpeed >= entry.minSpeed;
        const maxInBounds =
          entry.maxSpeed === undefined || absoluteSpeed <= entry.maxSpeed;

        if (!minInBounds || !maxInBounds) {
          continue;
        }

        let cells: ISymbolMatrixCell[];

        // On final stopping shift, force-check every attached visible symbol on this reel
        // so no previously blurred symbol can remain after settle.
        if (isFinalStoppingShift) {
          cells = animator.attachedCells;
        } else if (Boolean(entry.allSymbols)) {
          cells = animator.attachedCells;
        } else {
          const index =
            configuredSpeed > 0 ? 0 : animator.attachedCells.length - 1;
          cells = [animator.attachedCells[index]];
        }

        for (const cell of cells) {
          const symbol = cell.getSymbol();
          const sourceAnimationState =
            this._animationStates[entryIndex].getValue(cell);
          let targetAnimationState = sourceAnimationState;

          // For Wild and High symbols (Sym0-Sym5), replace vblur with height-based animation states
          // Low and Scatter symbols (Sym6-Sym13) use vblur normally
          if (targetAnimationState === SymbolAnimationStates.VBLUR) {
            if (columnIndex >= 0) {
              const heightOverrideState = this.getHeightOverrideStateForVBlur(
                symbol,
                columnIndex,
              );
              if (heightOverrideState) {
                targetAnimationState = heightOverrideState;
              }
            }
          }

          if(isFinalStoppingShift) {
            targetAnimationState = SymbolAnimationStates.STATIC;
          }

          symbol.setAnimationState(targetAnimationState);
        }
      }
    }

    /**
     * Gets override state for vertical blur based on symbol type and reel height.
     *
     * Rules:
     * - Low symbols (Sym6–Sym11 and Sym6ab–Sym11ab):
     *   - Use normal vblur if it exists.
     *   - If vblur does not exist, fall back to Height2_Blur–Height8_Blur (height-based).
     * - Scatter, SuperScatter, Wild and High symbols:
     *   - Use height-based vblur2–vblur8 if available.
     *
     * @param symbol The symbol to check.
     * @param columnIndex The column index of the symbol.
     * @returns The override state name or undefined to keep default vblur.
     */
    private getHeightOverrideStateForVBlur(
      symbol: Zen.Slots.IDisplaySymbol,
      columnIndex: number,
    ): string | undefined {
      if (!symbol) {
        return undefined;
      }

      const symbolContent = symbol.symbolContent;
      if (!symbolContent || !symbolContent.animationStates) {
        return undefined;
      }

      const animationStates = symbolContent.animationStates as {
        [key: string]: any;
      };

      const symbolName = symbol.symbolName || "";
      const lowerName = symbolName.toLowerCase();

      let isLowSymbol = false;
      let isHighWildOrScatterSymbol = false;

      // -----------------------------
      // ✅ CORRECT CLASSIFICATION
      // -----------------------------

      // Low1–Low6 (+ AB variants)
      if (/^low[1-6]/i.test(symbolName)) {
        isLowSymbol = true;
      }

      // High1–High5 (+ AB variants)
      else if (/^high[1-5]/i.test(symbolName)) {
        isHighWildOrScatterSymbol = true;
      }

      // Wild / Scatter / SuperScatter
      else if (
        lowerName.indexOf("scatter") !== -1 ||
        lowerName.indexOf("superscatter") !== -1 ||
        lowerName.indexOf("wild") !== -1
      ) {
        isHighWildOrScatterSymbol = true;
      }

      // If not classified → default behaviour
      if (!isLowSymbol && !isHighWildOrScatterSymbol) {
        return undefined;
      }

      // -----------------------------
      // Get Reel Height
      // -----------------------------
      const reelHeights = Zen.DataManager.getValue<number[]>(
        Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS,
      );

      if (!Array.isArray(reelHeights)) {
        return undefined;
      }

      const symbolHeight =
        reelHeights[columnIndex] !== undefined ? reelHeights[columnIndex] : 4;

      const clampedHeight = Math.max(2, Math.min(8, symbolHeight));

      // =========================================================
      // 🔹 LOW SYMBOL LOGIC
      // =========================================================
      if (isLowSymbol) {
        // Prefer normal vblur
        if (animationStates[SymbolAnimationStates.VBLUR]) {
          return undefined; // keep default
        }

        // Fallback to Height{N}_Blur
        const heightBlurStateName = `Height${clampedHeight}_Blur`;

        if (animationStates[heightBlurStateName]) {
          return heightBlurStateName;
        }

        return undefined;
      }

      // =========================================================
      // 🔹 HIGH / WILD / SCATTER LOGIC
      // =========================================================
      if (isHighWildOrScatterSymbol) {
        const heightStateName = `Height${clampedHeight}`;

        if (animationStates[heightStateName]) {
          return heightStateName;
        }

        return undefined;
      }

      return undefined;
    }
  }
}
