/// <reference path="./dynamicRepositionByValueBehaviorConfig.ts" />

module Game {
  /**
   * Adjusts position (x, y) and scale (scaleX, scaleY) dynamically based on a value that is set.
   * For winSummaryValueGameObject: winSummaryValue is used to set the win value; this behavior
   * subscribes to that value (message or component .text) and applies the correct position/scale.
   * Can be attached to a GameObject or to the component that holds the value (e.g. winSummaryValue).
   */
  export class DynamicRepositioningByValueBehavior extends Zen.BaseBehavior {
    public owner: Zen.IGameEntity;
    protected _config: DynamicRepositioningByValueBehaviorConfig;
    private _valueSource: { text?: string } | undefined;

    public constructor(config: DynamicRepositioningByValueBehaviorConfig) {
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
      return new DynamicRepositioningByValueBehavior(this._config as DynamicRepositioningByValueBehaviorConfig);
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
      this.applyTransformFromParsedValue(this.parseNumericValue(text));
      return false;
    }

    private onOrientationChange(): boolean {
      const text =
        this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
      this.applyTransformFromParsedValue(this.parseNumericValue(text));
      return false;
    }

    private parseNumericValue(text: string): number {
      if (!text || !text.trim()) return 0;
      const cleaned = text.replace(/,/g, "").trim();
      const value = parseFloat(cleaned);
      return isNaN(value) ? 0 : value;
    }

    private applyTransformFromParsedValue(value: number): void {
      const gameObject = this.owningGameObject;
      if (!Zen.Utilities.exists(gameObject) || !gameObject.transform) return;

      const useSmall = this._config.smallValueThreshold > 0 && value < this._config.smallValueThreshold;
      const useLong = value >= this._config.valueThreshold;

      let set: IDeviceTransformSetByValue;
      if (useSmall && Object.keys(this._config.smallValueTransform).length > 0) {
        set = this._config.smallValueTransform;
      } else if (useLong) {
        set = this._config.longValueTransform;
      } else {
        set = this._config.defaultTransform;
      }

      const overrides = this.getOverridesForCurrentContext(set);
      if (!overrides) return;

      if (Zen.Utilities.exists(overrides.positionX)) gameObject.transform.position.x = overrides.positionX;
      if (Zen.Utilities.exists(overrides.positionY)) gameObject.transform.position.y = overrides.positionY;
      if (Zen.Utilities.exists(overrides.scaleX)) gameObject.transform.scale.x = overrides.scaleX;
      if (Zen.Utilities.exists(overrides.scaleY)) gameObject.transform.scale.y = overrides.scaleY;
    }

    private getOverridesForCurrentContext(set: IDeviceTransformSetByValue): ITransformOverridesByValue | undefined {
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
      DynamicRepositioningByValueBehaviorConfig,
      DynamicRepositioningByValueBehavior,
      "dynamicRepositionByValue"
    )
  );
}
