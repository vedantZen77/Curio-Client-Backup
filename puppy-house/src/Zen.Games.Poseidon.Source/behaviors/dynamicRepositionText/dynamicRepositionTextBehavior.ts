/// <reference path="./dynamicRepositionTextBehaviorConfig.ts" />
/// <reference path="../../messages/transitionMessages.ts" />

module Game {
  /**
   * For text components only: applies position (x, y) and scale (scaleX, scaleY) based on
   * a numeric value parsed from a text component. Use for free spins summary award, etc.
   * Value is read from the text component's .text (or from message parcel when set).
   */
  export class DynamicRepositioningTextBehavior extends Zen.BaseBehavior {
    public owner: Zen.IGameEntity;
    protected _config: DynamicRepositioningTextBehaviorConfig;
    private _valueSource: { text?: string } | undefined;

    public constructor(config: DynamicRepositioningTextBehaviorConfig) {
      super(config);
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      const gameObject = this.owningGameObject;
      if (!gameObject || !gameObject.transform) return;

      const ownerAny = owner as any;
      if (Zen.Utilities.exists(ownerAny?.text) || typeof ownerAny?.text === "string") {
        this._valueSource = ownerAny;
      } else if (this._config.textComponentName) {
        this._valueSource = gameObject.getComponentByName<Zen.ISystemTextComponent>(
          this._config.textComponentName,
          true
        ) as { text?: string } | undefined;
      }

      if (!this._valueSource) return;

      if (this._config.messageCodeForValueUpdate) {
        this.subscribe(this._config.messageCodeForValueUpdate, this.onValueUpdateMessage.bind(this));
      }
      if (this._config.orientationChangeMessageCode) {
        this.subscribe(this._config.orientationChangeMessageCode, this.onOrientationChange.bind(this));
      }
    }

    public destroy(): void {
      super.destroy();
      this._valueSource = undefined;
    }

    public clone(): Zen.IBehavior {
      return new DynamicRepositioningTextBehavior(this._config as DynamicRepositioningTextBehaviorConfig);
    }

    private onValueUpdateMessage(message?: Zen.IMessage): boolean {
      let text = "";
      if (message && message.parcel !== undefined) {
        const p = message.parcel;
        text = typeof p === "string" ? p : Zen.Utilities.exists((p as any).text) ? String((p as any).text) : "";
      }
      if (!text && this._valueSource && Zen.Utilities.exists(this._valueSource.text)) {
        text = String(this._valueSource.text);
      }
      this.applyTransform(text);
      return false;
    }

    private onOrientationChange(): boolean {
      const text =
        this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
      this.applyTransform(text);
      return false;
    }

    private parseNumericValue(text: string): number {
      if (!text || !text.trim()) return 0;
      // If counting items mode, count the number of multipliers (e.g., "3X 5X 8X" = 3 items)
      if (this._config.countItemsInText) {
        return this.countMultiplierItems(text);
      }
      const cleaned = text.replace(/,/g, "").trim();
      const value = parseFloat(cleaned);
      return isNaN(value) ? 0 : value;
    }

    private countMultiplierItems(text: string): number {
      if (!text || !text.trim()) return 0;
      // Count occurrences of multiplier pattern (e.g., "3X", "10X", etc.)
      // Matches numbers followed by 'X' (case insensitive)
      const multiplierPattern = /\d+X/gi;
      const matches = text.match(multiplierPattern);
      return matches ? matches.length : 0;
    }

    /**
     * Applies position/scale from the appropriate tier. When useTextLengthForTiers is true,
     * tier is chosen from display string length; otherwise from parsed numeric value (or item count).
     */
    private applyTransform(text: string): void {
      const gameObject = this.owningGameObject;
      if (!Zen.Utilities.exists(gameObject) || !gameObject.transform) return;

      let set: IDeviceTransformSetText;
      if (this._config.useTextLengthForTiers) {
        const len = (text || "").trim().length;
        if (len <= this._config.shortTextLength && Object.keys(this._config.smallValueTransform).length > 0) {
          set = this._config.smallValueTransform;
        } else if (len >= this._config.longTextLength) {
          set = this._config.longValueTransform;
        } else {
          set = this._config.defaultTransform;
        }
      } else {
        const value = this.parseNumericValue(text);
        const useSmall = this._config.smallValueThreshold > 0 && value < this._config.smallValueThreshold;
        const useLong = value >= this._config.valueThreshold;
        if (useSmall && Object.keys(this._config.smallValueTransform).length > 0) {
          set = this._config.smallValueTransform;
        } else if (useLong) {
          set = this._config.longValueTransform;
        } else {
          set = this._config.defaultTransform;
        }
      }

      const overrides = this.getOverridesForCurrentContext(set);
      if (!overrides) return;

      if (Zen.Utilities.exists(overrides.positionX)) gameObject.transform.position.x = overrides.positionX;
      if (Zen.Utilities.exists(overrides.positionY)) gameObject.transform.position.y = overrides.positionY;
      if (Zen.Utilities.exists(overrides.scaleX)) gameObject.transform.scale.x = overrides.scaleX;
      if (Zen.Utilities.exists(overrides.scaleY)) gameObject.transform.scale.y = overrides.scaleY;
    }

    private getOverridesForCurrentContext(set: IDeviceTransformSetText): ITransformOverridesText | undefined {
      const isMobile = Zen.DeviceCapabilities.basicDeviceType === Zen.BasicDeviceType.MOBILE;
      if (!isMobile) return set.desktop;
      const orientation = Zen.DeviceCapabilities.getDeviceOrientation();
      const preferred =
        orientation === Zen.Orientation.PORTRAIT ? set.mobilePortrait : set.mobileLandscape;
      return preferred || set.desktop || set.mobileLandscape || set.mobilePortrait;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      DynamicRepositioningTextBehaviorConfig,
      DynamicRepositioningTextBehavior,
      "dynamicRepositionText"
    )
  );
}
