module Game {
  /**
   * Per-context transform values for win value repositioning. All fields optional.
   */
  export interface ITransformOverridesWinValue {
    positionX?: number;
    positionY?: number;
    scaleX?: number;
    scaleY?: number;
  }

  /**
   * Transform sets per device/orientation for win value repositioning.
   */
  export interface IDeviceTransformSetWinValue {
    desktop?: ITransformOverridesWinValue;
    mobileLandscape?: ITransformOverridesWinValue;
    mobilePortrait?: ITransformOverridesWinValue;
  }

  /**
   * Configuration for DynamicWinValueRepositioningBehavior.
   * Dynamically repositions and scales win value displays based on the actual win amount.
   * Supports 4 tiers of values with distinct transform sets for each tier.
   */
  export class DynamicWinValueRepositioningBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Name of the text component to read value from (e.g. "winSummaryValue").
     * Required when attached to a GameObject; optional when attached to a text component (owner is used).
     */
    public textComponentName: string = "";

    /**
     * Threshold for tier 1 (smallest values). Values < tier1Threshold use tier1Transform.
     * Example: 100 (values under 100 get maximum scaling)
     */
    public tier1Threshold: number = 100;

    /**
     * Threshold for tier 2 (small values). Values < tier2Threshold use tier2Transform.
     * Example: 1000 (values 100-999 get medium-high scaling)
     */
    public tier2Threshold: number = 1000;

    /**
     * Threshold for tier 3 (medium values). Values < tier3Threshold use tier3Transform.
     * Example: 10000 (values 1000-9999 get medium scaling)
     */
    public tier3Threshold: number = 10000;

    // Tier 4: values >= tier3Threshold use tier4Transform (largest values, standard scaling)

    /**
     * Transform set for tier 1 (values < tier1Threshold). Typically uses largest scale.
     */
    public tier1Transform: IDeviceTransformSetWinValue = {};

    /**
     * Transform set for tier 2 (tier1Threshold <= value < tier2Threshold).
     */
    public tier2Transform: IDeviceTransformSetWinValue = {};

    /**
     * Transform set for tier 3 (tier2Threshold <= value < tier3Threshold).
     */
    public tier3Transform: IDeviceTransformSetWinValue = {};

    /**
     * Transform set for tier 4 (value >= tier3Threshold). Typically uses standard scale.
     */
    public tier4Transform: IDeviceTransformSetWinValue = {};

    public messageCodeForValueUpdate: string = "";
    public orientationChangeMessageCode: string = "";

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      if (Zen.Utilities.exists(jsonConfiguration.textComponentName)) {
        this.textComponentName = jsonConfiguration.textComponentName;
      }
      if (Zen.Utilities.exists(jsonConfiguration.tier1Threshold)) {
        this.tier1Threshold = Number(jsonConfiguration.tier1Threshold);
      }
      if (Zen.Utilities.exists(jsonConfiguration.tier2Threshold)) {
        this.tier2Threshold = Number(jsonConfiguration.tier2Threshold);
      }
      if (Zen.Utilities.exists(jsonConfiguration.tier3Threshold)) {
        this.tier3Threshold = Number(jsonConfiguration.tier3Threshold);
      }
      if (jsonConfiguration.tier1Transform) {
        this.tier1Transform = this.parseDeviceTransformSet(jsonConfiguration.tier1Transform);
      }
      if (jsonConfiguration.tier2Transform) {
        this.tier2Transform = this.parseDeviceTransformSet(jsonConfiguration.tier2Transform);
      }
      if (jsonConfiguration.tier3Transform) {
        this.tier3Transform = this.parseDeviceTransformSet(jsonConfiguration.tier3Transform);
      }
      if (jsonConfiguration.tier4Transform) {
        this.tier4Transform = this.parseDeviceTransformSet(jsonConfiguration.tier4Transform);
      }
      if (Zen.Utilities.exists(jsonConfiguration.messageCodeForValueUpdate)) {
        this.messageCodeForValueUpdate = jsonConfiguration.messageCodeForValueUpdate;
      }
      if (Zen.Utilities.exists(jsonConfiguration.orientationChangeMessageCode)) {
        this.orientationChangeMessageCode = jsonConfiguration.orientationChangeMessageCode;
      }
    }

    private parseDeviceTransformSet(obj: any): IDeviceTransformSetWinValue {
      const set: IDeviceTransformSetWinValue = {};
      if (obj.desktop) set.desktop = this.parseOverrides(obj.desktop);
      if (obj.mobileLandscape) set.mobileLandscape = this.parseOverrides(obj.mobileLandscape);
      if (obj.mobilePortrait) set.mobilePortrait = this.parseOverrides(obj.mobilePortrait);
      return set;
    }

    private parseOverrides(obj: any): ITransformOverridesWinValue {
      const o: ITransformOverridesWinValue = {};
      if (Zen.Utilities.exists(obj.positionX)) o.positionX = Number(obj.positionX);
      if (Zen.Utilities.exists(obj.positionY)) o.positionY = Number(obj.positionY);
      if (Zen.Utilities.exists(obj.scaleX)) o.scaleX = Number(obj.scaleX);
      if (Zen.Utilities.exists(obj.scaleY)) o.scaleY = Number(obj.scaleY);
      return o;
    }
  }
}
