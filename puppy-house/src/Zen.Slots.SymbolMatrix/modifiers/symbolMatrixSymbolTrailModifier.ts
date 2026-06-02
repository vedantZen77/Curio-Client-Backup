module Zen.Slots {
  /**
   * A state representation of an active trailing symbol.
   */
  interface ISymbolMatrixTrailingSymbolState {
    /**
     * The trailing symbol reference.
     */
    symbol: Zen.Slots.IDisplaySymbol;

    /**
     * The velocity to be applied every frame to the trailing symbol.
     */
    velocity: Zen.Vector3;

    /**
     * The animation state to be shown while trailing.
     */
    animationState: string;

    /**
     * The distance remaining before the trailing symbol will be pooled.
     */
    distanceRemaining: number;

    /**
     * Whether the current frame is the pre-shift on which this state was generated.
     */
    isPreShift: boolean;
  }

  /**
   * An individual entry within a symbol trail modifier config.
   */
  interface ISymbolMatrixSymbolTrailModifierConfigEntry {
    /**
     * Name of symbol to be trailed.
     */
    symbol: string;

    /**
     * The amount of distance to travel before the symbol
     * trail is pooled.
     */
    distance: number;

    /**
     * The animation state to be displayed when trailing.
     */
    animationState: string;
  }

  /**
   * Configuration for a symbol trail modifier.
   */
  interface ISymbolMatrixSymbolTrailModifierConfig extends IBaseSymbolMatrixModifierConfig {
    /**
     * Configuration entries. One entry per trailing symbol.
     */
    entries: ISymbolMatrixSymbolTrailModifierConfigEntry[];
  }

  /**
   * A modifier which allows a symbol to visually "continue" spinning, which is particularly
   * useful for oversized symbols like those with trails.
   */
  export class SymbolMatrixSymbolTrailModifier
    extends BaseSymbolMatrixModifier
    implements ISymbolMatrixModifier
  {
    private _config: ISymbolMatrixSymbolTrailModifierConfig;
    private _activeTrailingSymbolStates: ISymbolMatrixTrailingSymbolState[] =
      [];

    /**
     * Creates a SymbolMatrixSymbolTrailModifier instance.
     */
    public constructor() {
      super();
    }

    /**
     * Destroys this instance.
     */
    public destroy(): void {
      this._matrix.removeOperationListener(
        SymbolMatrixOperations.PRE_SHIFT,
        this.onPreShift.bind(this),
      );

      super.destroy();
    }

    /**
     * Factory product type.
     */
    public get type(): string {
      return SymbolMatrixModifierTypes.SYMBOL_TRAIL;
    }

    /**
     * Initializes this modifier.
     * @param matrix
     */
    public initialize(matrix: ISymbolMatrix): void {
      super.initialize(matrix);

      // Cast config
      this._config = this
        ._modifierConfig as ISymbolMatrixSymbolTrailModifierConfig;

      // Add operation listeners
      this._matrix.addOperationListener(
        SymbolMatrixOperations.PRE_SHIFT,
        this.onPreShift.bind(this),
      );
    }

    /**
     * Modifier update routine.
     * @param deltaTime
     */
    public update(deltaTime: number): void {
      super.update(deltaTime);
      let state: ISymbolMatrixTrailingSymbolState;

      for (let i = 0; i < this._activeTrailingSymbolStates.length; i++) {
        state = this._activeTrailingSymbolStates[i];

        // Skip this symbol state if this is the same frame on which it was created, to prevent an additional update being applied.
        if (state.isPreShift) {
          state.isPreShift = false;
          state.symbol.setAnimationState(state.animationState);
          continue;
        }

        state.symbol.transform.position.x += state.velocity.x * deltaTime;
        state.symbol.transform.position.y += state.velocity.y * deltaTime;
        state.symbol.transform.position.z += state.velocity.z * deltaTime;
        state.distanceRemaining -= Math.abs(state.velocity.x * deltaTime);
        state.distanceRemaining -= Math.abs(state.velocity.y * deltaTime);
        state.distanceRemaining -= Math.abs(state.velocity.z * deltaTime);

        if (state.distanceRemaining <= 0) {
          this._matrix.poolSymbol(state.symbol);
          this._activeTrailingSymbolStates.splice(i, 1);
        }
      }
    }

    /**
     * Pre-shift operation handler.
     */
    private onPreShift(params: ISymbolMatrixShiftOperationParams): void {
      const animator = params.animator as Zen.Slots.SymbolMatrixSpinAnimator;
      let symbol: IDisplaySymbol;
      let clone: IDisplaySymbol;
      let cell: ISymbolMatrixCell;
      let cellIndex = animator.attachedCells.length - 1;

      // If spinning counter-wise (up, left, forward), target the last symbol instead of the first
      if (
        animator.direction.x < 0 ||
        animator.direction.y < 0 ||
        animator.direction.z < 0
      ) {
        cellIndex = 0;
      }

      // Get the correct blur state for the spin direction.
      let blurState: string =
        animator.direction.y !== 0
          ? SymbolAnimationStates.VBLUR
          : SymbolAnimationStates.HBLUR;

      // Get cell symbol
      cell = animator.attachedCells[cellIndex];
      symbol = cell.getSymbol();

      // For Wild and High symbols (Sym0-Sym5), replace vblur with height-based animation states
      // Low and Scatter symbols (Sym6-Sym13) use vblur normally
      if (blurState === SymbolAnimationStates.VBLUR) {
        const columnIndex = animator.attachedSymbolGroup?.groupIndex ?? -1;
        if (columnIndex >= 0) {
          const heightOverrideState = this.getHeightOverrideStateForVBlur(
            symbol,
            columnIndex,
          );
          if (heightOverrideState) {
            blurState = heightOverrideState;
          }
        }
      }

      // Handle each entry
      for (let entry of this._config.entries) {
        const matchingSymbolName =
          entry.symbol === symbol.symbolName || entry.symbol === "*";
        const matchingAnimationState =
          entry.animationState === symbol.symbolMetaData?.animationState ||
          entry.animationState === "*";

        // Handle symbols with a config entry and a matching animation
        if (symbol.isVisible && matchingSymbolName && matchingAnimationState) {
          // Create pooled clone of the current symbol
          clone = this._matrix.getSymbol();
          symbol.getParent().addChild(clone);
          clone.swap(symbol.symbolName);

          // Default to setting to blur, as this mod always handles symbols in motion.
          // This will be overridden by the symbol animation state below, but allows for blending when that is desired.
          clone.setAnimationState(blurState);

          // Inherit position
          clone.transform.copyFrom(symbol.transform);

          // Set animation state from metadata
          if (symbol.symbolMetaData?.animationState) {
            clone.setAnimationState(symbol.symbolMetaData.animationState);
          }

          // Save symbol for tracking
          this._activeTrailingSymbolStates.push({
            symbol: clone,
            velocity: animator.velocity,
            distanceRemaining: entry.distance,
            animationState: entry.animationState,
            isPreShift: true,
          });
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
