module Game {
  /**
   * Per-context transform values. All fields optional; only defined fields are applied.
   */
  export interface ITransformOverridesByValue {
    positionX?: number;
    positionY?: number;
    scaleX?: number;
    scaleY?: number;
  }

  export interface IDeviceTransformSetByValue {
    desktop?: ITransformOverridesByValue;
    mobileLandscape?: ITransformOverridesByValue;
    mobilePortrait?: ITransformOverridesByValue;
  }

  /**
   * Configuration for DynamicRepositioningByValueBehavior.
   * Adjusts position, scale dynamically based on a value that is set (e.g. via message or component).
   * Use for winSummaryValueGameObject: winSummaryValue sets the win value; this behavior uses that value.
   */
  export class DynamicRepositioningByValueBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Name of the component that holds the value (e.g. "winSummaryValue").
     * Optional when attached to that component (owner is used as value source).
     */
    public textComponentName: string = "";

    public valueThreshold: number = 1000;
    public smallValueThreshold: number = 0;
    public smallValueTransform: IDeviceTransformSetByValue = {};
    public defaultTransform: IDeviceTransformSetByValue = {};
    public longValueTransform: IDeviceTransformSetByValue = {};
    /**
     * Message that sets the value (e.g. "Game.WinPresentation.Operations.SET_WIN_SUMMARY_TEXT").
     * Parcel can be the value string or { text: value }.
     */
    public messageCodeForValueUpdate: string = "";
    public orientationChangeMessageCode: string = "";

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      if (Zen.Utilities.exists(jsonConfiguration.textComponentName)) {
        this.textComponentName = jsonConfiguration.textComponentName;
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

    private parseDeviceTransformSet(obj: any): IDeviceTransformSetByValue {
      const set: IDeviceTransformSetByValue = {};
      if (obj.desktop) set.desktop = this.parseOverrides(obj.desktop);
      if (obj.mobileLandscape) set.mobileLandscape = this.parseOverrides(obj.mobileLandscape);
      if (obj.mobilePortrait) set.mobilePortrait = this.parseOverrides(obj.mobilePortrait);
      return set;
    }

    private parseOverrides(obj: any): ITransformOverridesByValue {
      const o: ITransformOverridesByValue = {};
      if (Zen.Utilities.exists(obj.positionX)) o.positionX = Number(obj.positionX);
      if (Zen.Utilities.exists(obj.positionY)) o.positionY = Number(obj.positionY);
      if (Zen.Utilities.exists(obj.scaleX)) o.scaleX = Number(obj.scaleX);
      if (Zen.Utilities.exists(obj.scaleY)) o.scaleY = Number(obj.scaleY);
      return o;
    }
  }
}
