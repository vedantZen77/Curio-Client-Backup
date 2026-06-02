module Game {
  const SYMBOL_ICON_MAP: Zen.Dictionary<string> = {
    // Wild symbol
    wild: "Sym0_Coin",
    Wild: "Sym0_Coin",
    sym0: "Sym0_Coin",

    // High symbols (1-5)
    high1: "Sym01",
    high2: "Sym02",
    high3: "Sym03",
    high4: "Sym04",
    high5: "Sym05",
    high1ab: "Sym01",
    high2ab: "Sym02",
    high3ab: "Sym03",
    high4ab: "Sym04",
    high5ab: "Sym05",
    sym1: "Sym01",
    sym2: "Sym02",
    sym3: "Sym03",
    sym4: "Sym04",
    sym5: "Sym05",

    // Low symbols (1-6, mapped to Sym6-Sym11)
    low1: "Sym06",
    low2: "Sym07",
    low3: "Sym08",
    low4: "Sym09",
    low5: "Sym10",
    low6: "Sym11",
    low1ab: "Sym06",
    low2ab: "Sym07",
    low3ab: "Sym08",
    low4ab: "Sym09",
    low5ab: "Sym10",
    low6ab: "Sym11",
    sym6: "Sym06",
    sym7: "Sym07",
    sym8: "Sym08",
    sym9: "Sym09",
    sym10: "Sym10",
    sym11: "Sym11",

    // Scatter symbols (all scatter variants map to Sym13)
    scatter: "Sym13",
    scatterab: "Sym13",
    scatter1: "Sym13",
    scatter2: "Sym13",
    scatter3: "Sym13",
    scatter4: "Sym13",
    scatter5: "Sym13",
    sym11_1: "Sym13",
    sym11_2: "Sym13",
    sym11_3: "Sym13",
    sym11_4: "Sym13",
    sym11_5: "Sym13",
    sym11_6: "Sym13",
    symbol11: "Sym13",
    symbol13: "Sym13",
    sym13: "Sym13",

    // Super Scatter (Golden Yinyang)
    superscatter: "Sym12",
    superscatterab: "Sym12",
    sym12: "Sym12",
    symbol12: "Sym12",

    // Level Up Coin (uses Super Scatter icon for now based on symbols.json)
    levelupcoin: "Sym12",
    level_up_coin: "Sym12",

    // Legacy/Fallback mappings
    scatterfs: "Sym12",
    scatter_fs: "Sym12",
    scattervolcano: "Sym11",
    sym11_fs: "Sym12",
  };

  /**
   * Configuration fields expected by the payout display behavior.
   */
  export interface IPayoutDisplayBehaviorConfig {
    symbolCountComponentName: string;
    symbolIconComponentName: string;
    winAmountComponentName: string;
    waysCountComponentName: string;
    matrixName?: string;
    messages?: string[];
  }

  /**
   * Maps canonical atlas frame keys (from SYMBOL_ICON_MAP) to paytable image filenames.
   * Files are served from paytable/images/ which are uniform-dimension PNGs.
   */
  const FRAME_TO_PAYTABLE_IMAGE: Zen.Dictionary<string> = {
    Sym0_Coin: "Wild",
    Sym01: "High1",
    Sym02: "High2",
    Sym03: "High3",
    Sym04: "High4",
    Sym05: "High5",
    Sym06: "Low1",
    Sym07: "Low2",
    Sym08: "Low3",
    Sym09: "Low4",
    Sym10: "Low5",
    Sym11: "Low6",
    Sym12: "Scatter2",
    Sym13: "Scatter1",
    Wild: "Wild",
    High1: "High1",
    High2: "High2",
    High3: "High3",
    High4: "High4",
    High5: "High5",
    Low1: "Low1",
    Low2: "Low2",
    Low3: "Low3",
    Low4: "Low4",
    Low5: "Low5",
    Low6: "Low6",
    low1: "Low1",
    low2: "Low2",
    low3: "Low3",
    low4: "Low4",
    low5: "Low5",
    low6: "Low6",
    Scatter: "Scatter1",
    SuperScatter: "Scatter2",
    LevelUpCoin: "LevelUpCoin",
    High1AB: "High1",
    High2AB: "High2",
    High3AB: "High3",
    High4AB: "High4",
    High5AB: "High5",
    Low1AB: "Low1",
    Low2AB: "Low2",
    Low3AB: "Low3",
    Low4AB: "Low4",
    Low5AB: "Low5",
    Low6AB: "Low6",
    low1ab: "Low1",
    low2ab: "Low2",
    low3ab: "Low3",
    low4ab: "Low4",
    low5ab: "Low5",
    low6ab: "Low6",
    ScatterAB: "Scatter",
    SuperScatterAB: "SuperScatter",
  };

  /**
   * Behavior that updates the payout display with dynamic values from the game.
   */
  export class PayoutDisplayBehavior extends Zen.TriggerOnMessageBehavior {
    private readonly _payoutConfig: IPayoutDisplayBehaviorConfig;
    private _symbolCountComponent: Zen.ITextComponent;
    private _symbolIconComponent: Zen.ISpriteComponent;
    private _winAmountComponent: Zen.ITextComponent;
    private _waysCountComponent: Zen.ITextComponent;
    private _matrix: Zen.Slots.ISymbolMatrix;
    private _lastAppliedSymbolFrame: string;

    /**
     * Creates a new PayoutDisplayBehavior instance.
     * @param config The configuration for this behavior.
     */
    public constructor(config: IPayoutDisplayBehaviorConfig) {
      super(config as any);
      this._payoutConfig = config;
    }

    /**
     * Performs initialization and linking routines on this behavior.
     */
    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);
      // console.log("PayoutDisplayBehavior.initialize - owner:", this.owningGameObject?.name);
      // console.log("PayoutDisplayBehavior.initialize - config:", this._payoutConfig);

      this._symbolCountComponent = this.getTextComponent(
        this._payoutConfig.symbolCountComponentName
      );
      this._symbolIconComponent = this.getSpriteComponent(
        this._payoutConfig.symbolIconComponentName
      );
      this._winAmountComponent = this.getTextComponent(
        this._payoutConfig.winAmountComponentName
      );
      this._waysCountComponent = this.getTextComponent(
        this._payoutConfig.waysCountComponentName
      );

      // console.log("PayoutDisplayBehavior.initialize - symbolCountComponent:", this._symbolCountComponent?.name, this._symbolCountComponent);
      // console.log("PayoutDisplayBehavior.initialize - symbolIconComponent:", this._symbolIconComponent?.name, this._symbolIconComponent);
      // console.log("PayoutDisplayBehavior.initialize - winAmountComponent:", this._winAmountComponent?.name, this._winAmountComponent);
      // console.log("PayoutDisplayBehavior.initialize - waysCountComponent:", this._waysCountComponent?.name, this._waysCountComponent);

      const matrixName = this._payoutConfig.matrixName || "symbolMatrix";
      this._matrix = Zen.Slots.SymbolMatrix.getInstance(matrixName);
      // console.log("PayoutDisplayBehavior matrix", this._matrix);

      if (!this._matrix) {
        zenDiagnostics.warn(
          `PayoutDisplayBehavior '${this.name}' could not locate symbol matrix '${matrixName}'.`
        );
      }
    }

    /**
     * Triggers the behavior when the configured message is received.
     * @param userData The data parcel posted with the triggering message.
     */
    public trigger(userData?: any): void {
      super.trigger(userData);

      const waysPayInfo = userData as IWaysWinPayInfo;
      const cascadeResult = waysPayInfo?.cascades;

      if (!cascadeResult) {
        return;
      }

      const startState =
        cascadeResult.startState ?? cascadeResult.endState ?? [];
      const explodePositions = cascadeResult.explodePositions ?? [];

      const winSequence = this.getPrimaryWinSequence(cascadeResult);
      if (!winSequence) {
        this.updateSymbolCount(0);
        this.updateSymbolIcon(undefined);
        this.updateWinAmount(0);
        this.updateWaysCount(0);
        return;
      }

      /* 
            winSequence:
            {
    "sequenceType": "standard",
    "cascadeRound": 0,
    "id": "3xHigh4",
    "positions": [
        0,
        7,
        8,
        10,
        14
    ],
    "symbols": [
        "High4",
        "High4",
        "High4",
        "High4",
        "High4"
    ],
    "winAmount": 1800,
    "numberOfWins": 3
}


startState: [
    "High4",
    "Low6",
    "Low5",
    "Low2",
    null,
    null,
    null,
    "High4",
    "High4",
    "Low2",
    "High4",
    null,
    null,
    null,
    "High4",
    "Scatter1",
    "Low3",
    "Low1",
    null,
    null,
    null,
    "Low5",
    "High2",
    "High3",
    "High3",
    null,
    null,
    null,
    "Low2",
    "Low2",
    "Low2",
    "Low2",
    "Low2",
    null,
    null,
    "Low3",
    "High4",
    "Low6",
    "High3",
    "High3",
    null,
    null,
    null,
    "High2",
    "Low1",
    "Low3",
    "Low4",
    null
]


explodePositions: [0, 7, 8, 10, 14]
            
            */

      const symbolId = this.getSequenceSymbolId(
        winSequence,
        startState,
        explodePositions
      );
      const symbolCount = this.getSequenceSymbolCount(
        winSequence,
        explodePositions
      );
      const waysCount = this.getSequenceWays(winSequence, explodePositions);
      const winAmount = winSequence?.winAmount ?? cascadeResult.winAmount ?? 0;

      this.updateSymbolCount(symbolCount);
      this.updateSymbolIcon(symbolId);
      this.updateWinAmount(winAmount);
      this.updateWaysCount(waysCount);
    }

    private getTextComponent(componentName: string): Zen.ITextComponent {
      if (Zen.StringUtilities.isNullOrEmpty(componentName)) {
        return undefined;
      }

      // Try to find in owning game object first
      let component =
        this.owningGameObject?.getComponentByName<Zen.ITextComponent>(
          componentName,
          true // recursive
        );

      // If not found, try searching from the level
      if (!component && this.owningGameObject?.level) {
        component =
          this.owningGameObject.level.getComponentByName<Zen.ITextComponent>(
            componentName
          );
      }

      // If still not found, try searching all children manually
      if (!component && this.owningGameObject) {
        component = this.findComponentInChildren<Zen.ITextComponent>(
          this.owningGameObject,
          componentName
        );
      }

      if (!component) {
        zenDiagnostics.warn(
          `PayoutDisplayBehavior '${this.name}' could not find text component '${componentName}'. Owner: ${this.owningGameObject?.name}`
        );
      }

      return component;
    }

    private getSpriteComponent(componentName: string): Zen.ISpriteComponent {
      if (Zen.StringUtilities.isNullOrEmpty(componentName)) {
        return undefined;
      }

      // Try to find in owning game object first
      let component =
        this.owningGameObject?.getComponentByName<Zen.ISpriteComponent>(
          componentName,
          true // recursive
        );

      // If not found, try searching from the level
      if (!component && this.owningGameObject?.level) {
        component =
          this.owningGameObject.level.getComponentByName<Zen.ISpriteComponent>(
            componentName
          );
      }

      // If still not found, try searching all children manually
      if (!component && this.owningGameObject) {
        component = this.findComponentInChildren<Zen.ISpriteComponent>(
          this.owningGameObject,
          componentName
        );
      }

      if (!component) {
        zenDiagnostics.warn(
          `PayoutDisplayBehavior '${this.name}' could not find sprite component '${componentName}'. Owner: ${this.owningGameObject?.name}`
        );
      }

      return component;
    }

    private findComponentInChildren<T extends Zen.IComponent>(
      gameObject: Zen.IGameObject,
      componentName: string
    ): T {
      // Check this object's components
      const components = (gameObject as any)._components as Zen.IComponent[];
      if (components) {
        for (const comp of components) {
          if (comp.name === componentName) {
            return comp as T;
          }
        }
      }

      // Recursively check children
      const children = (gameObject as any)._children as Zen.IGameObject[];
      if (children) {
        for (const child of children) {
          const found = this.findComponentInChildren<T>(child, componentName);
          if (found) {
            return found;
          }
        }
      }

      return undefined;
    }

    private getPrimaryWinSequence(
      cascadeResult: Zen.Slots.ICascadeResult
    ): Zen.Slots.IWinSequence | undefined {
      // console.log("PayoutDisplayBehavior getPrimaryWinSequence", cascadeResult);
      const sequences: Zen.Slots.IWinSequence[] = [];

      if (cascadeResult.winSequences?.sequences) {
        sequences.push(...cascadeResult.winSequences.sequences);
      }

      if (cascadeResult.triggerSequences?.sequences) {
        sequences.push(...cascadeResult.triggerSequences.sequences);
      }

      if (sequences.length === 0) {
        return undefined;
      }

      sequences.sort((a, b) => (b.winAmount ?? 0) - (a.winAmount ?? 0));
      return sequences[0];
    }

    private getSequenceSymbolId(
      sequence: Zen.Slots.IWinSequence | undefined,
      state: string[],
      fallbackPositions: number[]
    ): string {
      // console.log(
      // "PayoutDisplayBehavior getSequenceSymbolId",
      //     sequence,
      //     state,
      //     fallbackPositions
      //   );
      if (sequence?.symbols && sequence.symbols.length > 0) {
        return sequence.symbols[0];
      }

      if (sequence?.positions && sequence.positions.length > 0) {
        const position = sequence.positions[0];
        const value = this.getSymbolIdFromPosition(position, state);
        if (value) {
          return value;
        }
      }

      if (fallbackPositions && fallbackPositions.length > 0) {
        const value = this.getSymbolIdFromPosition(fallbackPositions[0], state);
        if (value) {
          return value;
        }
      }

      return undefined;
    }

    private getSymbolIdFromPosition(position: number, state: string[]): string {
      if (!state || position === undefined || position === null) {
        return undefined;
      }

      if (position < 0 || position >= state.length) {
        return undefined;
      }

      const value = state[position];
      if (value === undefined || value === null) {
        return undefined;
      }

      return String(value);
    }

    private getSequenceSymbolCount(
      sequence: Zen.Slots.IWinSequence | undefined,
      fallbackPositions: number[]
    ): number {
      // console.log(
      //     "PayoutDisplayBehavior getSequenceSymbolCount",
      //     sequence,
      //     fallbackPositions
      //   );
      if (sequence?.symbols && sequence.symbols.length > 0) {
        return sequence.symbols.length;
      }

      if (sequence?.positions && sequence.positions.length > 0) {
        return sequence.positions.length;
      }

      if (fallbackPositions && fallbackPositions.length > 0) {
        return fallbackPositions.length;
      }

      return 0;
    }

    private getSequenceWays(
      sequence: Zen.Slots.IWinSequence | undefined,
      fallbackPositions: number[]
    ): number {
      if (sequence?.numberOfWins && sequence.numberOfWins > 0) {
        return sequence.numberOfWins;
      }

      if (sequence?.positions && sequence.positions.length > 0) {
        return this.calculateWaysFromPositions(sequence.positions);
      }

      if (fallbackPositions && fallbackPositions.length > 0) {
        return this.calculateWaysFromPositions(fallbackPositions);
      }

      return 0;
    }

    private calculateWaysFromPositions(positions: number[]): number {
      if (!positions || positions.length === 0) {
        return 0;
      }

      const defaultColumns = 6;
      const defaultRows = 8;

      const columns = Math.max(
        1,
        Math.floor(this._matrix?.size?.x ?? defaultColumns)
      );
      const rows = Math.max(
        1,
        Math.floor(this._matrix?.size?.y ?? defaultRows)
      );

      const symbolsPerReel: { [index: number]: number } = {};

      for (const position of positions) {
        if (position === undefined || position === null || position < 0) {
          continue;
        }

        const reelIndex = Math.floor(position / rows);
        if (reelIndex < 0 || reelIndex >= columns) {
          continue;
        }

        symbolsPerReel[reelIndex] = (symbolsPerReel[reelIndex] ?? 0) + 1;
      }

      const counts: number[] = [];
      for (const reelIndex in symbolsPerReel) {
        if (symbolsPerReel.hasOwnProperty(reelIndex)) {
          counts.push(symbolsPerReel[reelIndex]);
        }
      }
      if (counts.length === 0) {
        return 0;
      }

      // console.log("PayoutDisplayBehavior calculateWaysFromPositions", counts);

      return counts.reduce((total, count) => total * count, 1);
    }

    private updateSymbolCount(count: number): void {
      // console.log( "PayoutDisplayBehavior updateSymbolCount", count, "component:", this._symbolCountComponent );

      // Lazy resolution: try to find component again if it wasn't found during init
      if (!this._symbolCountComponent) {
        // console.warn("PayoutDisplayBehavior updateSymbolCount - NO COMPONENT FOUND, attempting lazy resolution");
        this._symbolCountComponent = this.getTextComponent(
          this._payoutConfig.symbolCountComponentName
        );
      }

      if (!this._symbolCountComponent) {
        // console.error("PayoutDisplayBehavior updateSymbolCount - STILL NO COMPONENT FOUND after lazy resolution");
        return;
      }

      const value = Math.max(0, count);
      const text = `${value}X`;
      // console.log("PayoutDisplayBehavior updateSymbolCount - setting text to:", text);

      this.applyText(this._symbolCountComponent, text);
      this.ensureComponentVisible(this._symbolCountComponent);

      // console.log("PayoutDisplayBehavior updateSymbolCount - after apply, component.text:", this._symbolCountComponent.text);
    }

    private updateSymbolIcon(symbolId?: string): void {
      // Lazy resolution
      if (!this._symbolIconComponent) {
        this._symbolIconComponent = this.getSpriteComponent(
          this._payoutConfig.symbolIconComponentName
        );
      }

      if (!this._symbolIconComponent) {
        return;
      }

      const imageName = this.resolvePaytableImageName(symbolId);
      const imagePath = `paytable/images/${imageName}.png`;

      // console.log(
      //   "[PayoutDisplay] Symbol icon update:",
      //   "symbolId =", symbolId,
      //   "=> imageName =", imageName,
      //   "=> imagePath =", imagePath
      // );

      if (this._lastAppliedSymbolFrame === imagePath) {
        return;
      }

      const spriteComponent = this._symbolIconComponent as Zen.SpriteComponent;
      if (!spriteComponent) {
        return;
      }

      // Ensure the underlying _sprite object exists (created on first load)
      if (!spriteComponent.isLoaded) {
        spriteComponent.load();
      }

      const zenSprite = (spriteComponent as any)._sprite as Zen.ISprite;
      if (!zenSprite) {
        return;
      }

      // Load the paytable image by URL path. PIXI caches textures by URL so each
      // image is only fetched from the server once.
      const texture = Zen.PixiTexture.fromImage(imagePath);
      zenSprite.texture = texture;

      this._lastAppliedSymbolFrame = imagePath;
      this.ensureComponentVisible(spriteComponent);
    }

    /**
     * Resolves the paytable image filename for a given symbol ID.
     * Uses SYMBOL_ICON_MAP to normalise the symbol to a canonical frame key,
     * then maps that frame key to the corresponding uniform-dimension PNG in
     * the paytable/images/ directory.
     */
    private resolvePaytableImageName(symbolId?: string): string {
      const fallback = "High2";

      if (!symbolId) {
        return fallback;
      }

      const lowerSymbolId = symbolId.trim().toLowerCase();
      if (lowerSymbolId.length === 0) {
        return fallback;
      }

      const canonicalFrame = SYMBOL_ICON_MAP[lowerSymbolId];
      if (canonicalFrame) {
        const mapped = FRAME_TO_PAYTABLE_IMAGE[canonicalFrame];
        // console.log(
        //   "[PayoutDisplay] resolvePaytableImageName:",
        //   "symbolId =", symbolId,
        //   "lowerSymbolId =", lowerSymbolId,
        //   "canonicalFrame =", canonicalFrame,
        //   "mappedImage =", mapped ?? "(fallback)"
        // );
        return mapped ?? fallback;
      }

      // console.log(
      //   "[PayoutDisplay] resolvePaytableImageName:",
      //   "symbolId =", symbolId,
      //   "lowerSymbolId =", lowerSymbolId,
      //   "canonicalFrame = (none)",
      //   "mappedImage = (fallback)"
      // );

      return fallback;
    }

    private updateWinAmount(amount: number): void {
      // console.log( "PayoutDisplayBehavior updateWinAmount", amount, "component:", this._winAmountComponent );

      // Lazy resolution
      if (!this._winAmountComponent) {
        // console.warn("PayoutDisplayBehavior updateWinAmount - NO COMPONENT FOUND, attempting lazy resolution");
        this._winAmountComponent = this.getTextComponent(
          this._payoutConfig.winAmountComponentName
        );
      }

      if (!this._winAmountComponent) {
        // console.error("PayoutDisplayBehavior updateWinAmount - STILL NO COMPONENT FOUND after lazy resolution");
        return;
      }

      const text = Zen.CurrencyManager.formatCurrency(amount);
      // console.log("PayoutDisplayBehavior updateWinAmount - setting text to:", text);

      this.applyText(this._winAmountComponent, text);
      this.ensureComponentVisible(this._winAmountComponent);

      // console.log("PayoutDisplayBehavior updateWinAmount - after apply, component.text:", this._winAmountComponent.text);
    }

    private updateWaysCount(ways: number): void {
      // console.log( "PayoutDisplayBehavior updateWaysCount", ways, "component:", this._waysCountComponent );

      // Lazy resolution
      if (!this._waysCountComponent) {
        // console.warn("PayoutDisplayBehavior updateWaysCount - NO COMPONENT FOUND, attempting lazy resolution");
        this._waysCountComponent = this.getTextComponent(
          this._payoutConfig.waysCountComponentName
        );
      }

      if (!this._waysCountComponent) {
        // console.error("PayoutDisplayBehavior updateWaysCount - STILL NO COMPONENT FOUND after lazy resolution");
        return;
      }

      const value = Math.max(0, ways);
      const text = `${value}`;
      // console.log("PayoutDisplayBehavior updateWaysCount - setting text to:", text);

      this.applyText(this._waysCountComponent, text);
      this.ensureComponentVisible(this._waysCountComponent);

      // console.log("PayoutDisplayBehavior updateWaysCount - after apply, component.text:", this._waysCountComponent.text);
    }

    /**
     * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
     */
    public clone(): Zen.IBehavior {
      return new PayoutDisplayBehavior(this._payoutConfig);
    }

    private applyText(component: Zen.ITextComponent, value: string): void {
      if (!component) {
        return;
      }

      const textComponent = component as Zen.BaseTextComponent;
      const sanitized = value ?? "";

      if (textComponent.text === sanitized) {
        return;
      }

      textComponent.text = sanitized;
    }

    private ensureComponentVisible(component: Zen.IComponent): void {
      if (!component) {
        return;
      }

      if (typeof component.isVisible === "boolean") {
        component.isVisible = true;
      } else if (typeof component.isVisible === "function") {
        (component as any).isVisible = true;
      }

      if ((component as any).alpha !== undefined) {
        (component as any).alpha = 1;
      }

      const owner = (component as any).gameObject as Zen.IGameObject;
      if (!owner) {
        return;
      }

      owner.isVisible = true;
      owner.alpha = 1;
    }
  }
}
