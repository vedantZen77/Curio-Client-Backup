/// <reference path="./dynamicWinValueRepositioningBehaviorConfig.ts" />

module Game {
  /**
   * For win value text components: dynamically repositions and scales based on the current win amount.
   * Monitors countup progress and adjusts transform for optimal visual presentation across value ranges.
   * Supports multiple value tiers (e.g., under 100, 100-999, 1000-9999, 10000+).
   */
  export class DynamicWinValueRepositioningBehavior extends Zen.BaseBehavior {
    public owner: Zen.IGameEntity;
    protected _config: DynamicWinValueRepositioningBehaviorConfig;
    private _valueSource: { text?: string } | undefined;
    private _currentValue: number = 0;
    private _countupActive: boolean = false;
    private _lastAppliedTier: number = -1;

    public constructor(config: DynamicWinValueRepositioningBehaviorConfig) {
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
        this.subscribe(this._config.messageCodeForValueUpdate, this.onCountupStartMessage.bind(this));
      }
      // Listen for countup complete to stop polling
      if ((Zen as any).Slots && (Zen as any).Slots.WinPresentationMessage) {
        this.subscribe((Zen as any).Slots.WinPresentationMessage.COUNT_UP_COMPLETE, this.onCountupCompleteMessage.bind(this));
      }
      // Also listen for explicit "set win summary text" operation which is used in turbo mode
      if ((Game as any).WinPresentation && (Game as any).WinPresentation.Operations && (Game as any).WinPresentation.Operations.SET_WIN_SUMMARY_TEXT) {
        this.subscribe((Game as any).WinPresentation.Operations.SET_WIN_SUMMARY_TEXT, this.onSetWinSummaryText.bind(this));
      }
      // Driver posts the literal string name in some paths (turbo); listen for that literal too
      this.subscribe("Game.WinPresentation.Operations.SET_WIN_SUMMARY_TEXT", this.onSetWinSummaryText.bind(this));
      if (this._config.orientationChangeMessageCode) {
        this.subscribe(this._config.orientationChangeMessageCode, this.onOrientationChange.bind(this));
      }
    }

    public destroy(): void {
      super.destroy();
      this._valueSource = undefined;
    }

    public clone(): Zen.IBehavior {
      return new DynamicWinValueRepositioningBehavior(
        this._config as DynamicWinValueRepositioningBehaviorConfig
      );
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
      const value = this.parseNumericValue(text);
      this._currentValue = value;
      this.applyTransformFromValue(value);
      return false;
    }

    private onCountupStartMessage(message?: Zen.IMessage): boolean {
      this._countupActive = true;
      // apply immediately based on current text
      // Prefer numeric value in the message parcel if provided (fast/turbo paths)
      let value = 0;
      if (message && message.parcel !== undefined) {
        const p = message.parcel as any;
        if (Zen.Utilities.exists(p.totalWin)) {
          value = Number(p.totalWin);
        } else if (Zen.Utilities.exists(p.startingValue)) {
          value = Number(p.startingValue);
        } else if (typeof p === "string") {
          value = this.parseNumericValue(String(p));
        }
      }
      if (!value) {
        const text = this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
        value = this.parseNumericValue(text);
      }
      this._currentValue = value;
      this.applyTransformFromValue(value);
      this._lastAppliedTier = this.computeTierForValue(value);
      return false;
    }

    private onCountupCompleteMessage(message?: Zen.IMessage): boolean {
      this._countupActive = false;
      // Apply final value transform
      let value = 0;
      if (message && message.parcel !== undefined) {
        const p = message.parcel as any;
        if (Zen.Utilities.exists(p.totalWin)) {
          value = Number(p.totalWin);
        } else if (typeof p === "string") {
          value = this.parseNumericValue(String(p));
        }
      }
      if (!value) {
        const text = this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
        value = this.parseNumericValue(text);
      }
      this._currentValue = value;
      this.applyTransformFromValue(value);
      this._lastAppliedTier = this.computeTierForValue(value);
      return false;
    }

    private onSetWinSummaryText(message?: Zen.IMessage): boolean {
      // Message parcel can be a formatted string or object; handle both
      if (!message) return false;
      let value = 0;
      if (message.parcel !== undefined) {
        const p = message.parcel as any;
        if (Zen.Utilities.exists(p.value)) {
          value = Number(p.value);
        } else if (Zen.Utilities.exists(p.text)) {
          value = this.parseNumericValue(String(p.text));
        } else if (typeof p === "string") {
          value = this.parseNumericValue(p);
        }
      } else if (typeof message.parcel === "string") {
        value = this.parseNumericValue(String(message.parcel));
      }

      // As a fallback, read from the text component
      if (!value) {
        const text = this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
        value = this.parseNumericValue(text);
      }

      this._currentValue = value;
      this.applyTransformFromValue(value);
      this._lastAppliedTier = this.computeTierForValue(value);
      return false;
    }

    private onOrientationChange(): boolean {
      const text =
        this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
      const value = this.parseNumericValue(text);
      this._currentValue = value;
      this.applyTransformFromValue(value);
      return false;
    }

    private parseNumericValue(text: string): number {
      if (!text || !text.trim()) return 0;
      const cleaned = text.replace(/,/g, "").trim();
      const value = parseFloat(cleaned);
      return isNaN(value) ? 0 : value;
    }

    // compute tier index: 1..4 mapped to 0..3
    private computeTierForValue(value: number): number {
      if (value < this._config.tier1Threshold) return 0;
      if (value < this._config.tier2Threshold) return 1;
      if (value < this._config.tier3Threshold) return 2;
      return 3;
    }

    // Called each frame by the engine when attached
    public update(delta: number): void {
      if (!this._countupActive) return;
      const text = this._valueSource && Zen.Utilities.exists(this._valueSource.text) ? String(this._valueSource.text) : "";
      const value = this.parseNumericValue(text);
      if (value === this._currentValue) return;
      this._currentValue = value;
      const tier = this.computeTierForValue(value);
      if (tier !== this._lastAppliedTier) {
        this.applyTransformFromValue(value);
        this._lastAppliedTier = tier;
      }
    }

    private applyTransformFromValue(value: number): void {
      const gameObject = this.owningGameObject;
      if (!Zen.Utilities.exists(gameObject) || !gameObject.transform) return;

      // Determine which tier this value falls into
      let set: IDeviceTransformSetWinValue;

      if (value < this._config.tier1Threshold) {
        set = this._config.tier1Transform; // Smallest values (e.g., < 100)
      } else if (value < this._config.tier2Threshold) {
        set = this._config.tier2Transform; // Small values (e.g., 100-999)
      } else if (value < this._config.tier3Threshold) {
        set = this._config.tier3Transform; // Medium values (e.g., 1000-9999)
      } else {
        set = this._config.tier4Transform; // Large values (e.g., 10000+)
      }

      const overrides = this.getOverridesForCurrentContext(set);
      if (!overrides) return;

      if (Zen.Utilities.exists(overrides.positionX)) gameObject.transform.position.x = overrides.positionX;
      if (Zen.Utilities.exists(overrides.positionY)) gameObject.transform.position.y = overrides.positionY;
      if (Zen.Utilities.exists(overrides.scaleX)) gameObject.transform.scale.x = overrides.scaleX;
      if (Zen.Utilities.exists(overrides.scaleY)) gameObject.transform.scale.y = overrides.scaleY;
    }

    private getOverridesForCurrentContext(set: IDeviceTransformSetWinValue): ITransformOverridesWinValue | undefined {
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
      DynamicWinValueRepositioningBehaviorConfig,
      DynamicWinValueRepositioningBehavior,
      "dynamicWinValueReposition"
    )
  );
}
