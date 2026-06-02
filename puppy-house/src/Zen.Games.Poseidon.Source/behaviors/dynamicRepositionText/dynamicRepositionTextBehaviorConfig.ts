module Game {
  /**
   * Per-context transform values. All fields optional; only defined fields are applied.
   */
  export interface ITransformOverridesText {
    positionX?: number;
    positionY?: number;
    scaleX?: number;
    scaleY?: number;
  }

  /**
   * Transform sets per device/orientation.
   */
  export interface IDeviceTransformSetText {
    desktop?: ITransformOverridesText;
    mobileLandscape?: ITransformOverridesText;
    mobilePortrait?: ITransformOverridesText;
  }

  /**
   * Configuration for DynamicRepositioningTextBehavior.
   * For text components only: value is read from a text component's .text.
   * Can operate in three modes:
   * 1. Numeric mode (default): parses numeric values (e.g., "100", "1000", "2340.30")
   * 2. Item count mode: counts multiplier items (e.g., "3X 5X 8X" counts as 3)
   * 3. Text length mode: tiers from display string length (e.g., "3.100.000,00" gets long scale)
   */
  export class DynamicRepositioningTextBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Name of the text component to read value from (e.g. "freeSpinsSummaryAwardValue").
     * Required when attached to a GameObject; optional when attached to a text component (owner is used).
     */
    public textComponentName: string = "";

    /**
     * When true, counts items in text (e.g., multipliers like "3X 5X 8X") instead of parsing numeric values.
     * Useful for displaying varying numbers of multipliers with appropriate scaling/positioning.
     */
    public countItemsInText: boolean = false;

    /**
     * When true, tier is chosen from display string length (shortTextLength / longTextLength) instead of parsed numeric value.
     * Use for formatted currency where long strings (e.g. "3.100.000,00") must get reduced scale regardless of locale.
     */
    public useTextLengthForTiers: boolean = false;

    /**
     * When useTextLengthForTiers is true: if text.length <= shortTextLength use smallValueTransform.
     */
    public shortTextLength: number = 6;

    /**
     * When useTextLengthForTiers is true: if text.length >= longTextLength use longValueTransform; else defaultTransform.
     */
    public longTextLength: number = 10;

    public valueThreshold: number = 1000;
    public smallValueThreshold: number = 0;
    public smallValueTransform: IDeviceTransformSetText = {};
    public defaultTransform: IDeviceTransformSetText = {};
    public longValueTransform: IDeviceTransformSetText = {};
    public messageCodeForValueUpdate: string = "";
    public orientationChangeMessageCode: string = "";

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      if (Zen.Utilities.exists(jsonConfiguration.textComponentName)) {
        this.textComponentName = jsonConfiguration.textComponentName;
      }
      if (Zen.Utilities.exists(jsonConfiguration.countItemsInText)) {
        this.countItemsInText = Boolean(jsonConfiguration.countItemsInText);
      }
      if (Zen.Utilities.exists(jsonConfiguration.useTextLengthForTiers)) {
        this.useTextLengthForTiers = Boolean(jsonConfiguration.useTextLengthForTiers);
      }
      if (Zen.Utilities.exists(jsonConfiguration.shortTextLength)) {
        this.shortTextLength = Number(jsonConfiguration.shortTextLength);
      }
      if (Zen.Utilities.exists(jsonConfiguration.longTextLength)) {
        this.longTextLength = Number(jsonConfiguration.longTextLength);
      }
      if (Zen.Utilities.exists(jsonConfiguration.valueThreshold)) {
        this.valueThreshold = Number(jsonConfiguration.valueThreshold);
      }
      if (Zen.Utilities.exists(jsonConfiguration.smallValueThreshold)) {
        this.smallValueThreshold = Number(jsonConfiguration.smallValueThreshold);
      }
      if (jsonConfiguration.smallValueTransform) {
        this.smallValueTransform = this.parseDeviceTransformSet(jsonConfiguration.smallValueTransform);
      }
      if (jsonConfiguration.defaultTransform) {
        this.defaultTransform = this.parseDeviceTransformSet(jsonConfiguration.defaultTransform);
      }
      if (jsonConfiguration.longValueTransform) {
        this.longValueTransform = this.parseDeviceTransformSet(jsonConfiguration.longValueTransform);
      }
      if (Zen.Utilities.exists(jsonConfiguration.messageCodeForValueUpdate)) {
        this.messageCodeForValueUpdate = jsonConfiguration.messageCodeForValueUpdate;
      }
      if (Zen.Utilities.exists(jsonConfiguration.orientationChangeMessageCode)) {
        this.orientationChangeMessageCode = jsonConfiguration.orientationChangeMessageCode;
      }
    }

    private parseDeviceTransformSet(obj: any): IDeviceTransformSetText {
      const set: IDeviceTransformSetText = {};
      if (obj.desktop) set.desktop = this.parseOverrides(obj.desktop);
      if (obj.mobileLandscape) set.mobileLandscape = this.parseOverrides(obj.mobileLandscape);
      if (obj.mobilePortrait) set.mobilePortrait = this.parseOverrides(obj.mobilePortrait);
      return set;
    }

    private parseOverrides(obj: any): ITransformOverridesText {
      const o: ITransformOverridesText = {};
      if (Zen.Utilities.exists(obj.positionX)) o.positionX = Number(obj.positionX);
      if (Zen.Utilities.exists(obj.positionY)) o.positionY = Number(obj.positionY);
      if (Zen.Utilities.exists(obj.scaleX)) o.scaleX = Number(obj.scaleX);
      if (Zen.Utilities.exists(obj.scaleY)) o.scaleY = Number(obj.scaleY);
      return o;
    }
  }
}
