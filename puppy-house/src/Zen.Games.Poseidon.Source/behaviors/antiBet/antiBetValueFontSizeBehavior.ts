module Game {
  /**
   * Configuration for AntiBetValueFontSizeBehavior.
   */
  export class AntiBetValueFontSizeBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Base font size for values with 5 or fewer digits. Default: 35
     */
    public baseFontSize: number = 35;

    /**
     * Maximum number of digits before font size scaling starts. Default: 5
     */
    public maxDigitsBeforeScale: number = 5;

    /**
     * Minimum font size to scale down to. Default: 20
     */
    public minFontSize: number = 20;

    /**
     * Name of the text component to adjust. Default: "antiBetValue"
     */
    public textComponentName: string = "antiBetValue";

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      if (Zen.Utilities.exists(jsonConfiguration.baseFontSize)) {
        this.baseFontSize = jsonConfiguration.baseFontSize;
      }

      if (Zen.Utilities.exists(jsonConfiguration.maxDigitsBeforeScale)) {
        this.maxDigitsBeforeScale = jsonConfiguration.maxDigitsBeforeScale;
      }

      if (Zen.Utilities.exists(jsonConfiguration.minFontSize)) {
        this.minFontSize = jsonConfiguration.minFontSize;
      }

      if (Zen.Utilities.exists(jsonConfiguration.textComponentName)) {
        this.textComponentName = jsonConfiguration.textComponentName;
      }
    }
  }

  /**
   * Adjusts font size of antiBetValue component based on the number of digits in the currency value.
   * Values with 5 or fewer digits use the base font size, longer values scale down proportionally.
   */
  export class AntiBetValueFontSizeBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Casted config reference.
     */
    protected _config: AntiBetValueFontSizeBehaviorConfig;

    /**
     * Reference to the text component.
     */
    private _textComponent: Zen.ISystemTextComponent;

    public constructor(config: AntiBetValueFontSizeBehaviorConfig) {
      super(config);
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      // Ensure we're attached to a game object
      if (!(owner instanceof Zen.GameObject)) {
        throw new Zen.InvalidAttachmentError(this, "GameObject");
      }

      // Find the text component (search recursively in case it's a child component)
      this._textComponent = this.owningGameObject.getComponentByName<Zen.ISystemTextComponent>(
        this._config.textComponentName,
        true // recursive
      );

      if (!this._textComponent) {
        throw new Error(
          `AntiBetValueFontSizeBehavior: Could not find text component "${this._config.textComponentName}"`
        );
      }

      // Subscribe to the antiBet value update message
      this.subscribe(
        "Game.AntiBet.Notifications.UPDATE_ANTIBET_VALUE",
        this.onAntiBetValueUpdated.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
      this._textComponent = undefined;
    }

    public clone(): Zen.IBehavior {
      return new AntiBetValueFontSizeBehavior(
        this._config as AntiBetValueFontSizeBehaviorConfig
      );
    }

    /**
     * Called when the antiBet value is updated.
     * Adjusts font size based on the number of digits in the text.
     */
    private onAntiBetValueUpdated(message?: Zen.IMessage): boolean {
      if (!message || !message.parcel || !message.parcel.text) {
        return false;
      }

      const text: string = message.parcel.text;

      // Skip if text is "FREE" or other non-numeric values
      if (text === "FREE" || isNaN(parseFloat(text))) {
        // Reset to base font size for non-numeric values
        this.updateFontSize(this._config.baseFontSize);
        return false;
      }

      // Count digits (excluding decimal point and formatting characters)
      const digitCount = this.countDigits(text);

      // Calculate font size based on digit count
      let fontSize: number;
      if (digitCount <= this._config.maxDigitsBeforeScale) {
        // Use base font size for values with 5 or fewer digits
        fontSize = this._config.baseFontSize;
      } else {
        // Scale down proportionally for values with more than 5 digits
        // Formula: fontSize = baseFontSize * (maxDigits / digitCount)
        // This ensures longer numbers get smaller font sizes
        const scaleFactor = this._config.maxDigitsBeforeScale / digitCount;
        fontSize = this._config.baseFontSize * scaleFactor;

        // Ensure we don't go below minimum font size
        fontSize = Math.max(fontSize, this._config.minFontSize);
      }

      this.updateFontSize(fontSize);
      return false;
    }

    /**
     * Counts the number of digits in a text string, excluding decimal points and formatting.
     * @param text The text to count digits in
     * @returns The number of digits
     */
    private countDigits(text: string): number {
      // Remove decimal points, commas, spaces, and other non-digit characters
      // Then count remaining digits
      const digitsOnly = text.replace(/[^0-9]/g, "");
      return digitsOnly.length;
    }

    /**
     * Updates the font size of the text component.
     * @param fontSize The new font size to apply
     */
    private updateFontSize(fontSize: number): void {
      if (!this._textComponent || !this._textComponent.style) {
        return;
      }

      // Update the fontSize in the style object
      const currentStyle = this._textComponent.style;
      if (currentStyle.fontSize !== fontSize) {
        // Create a new style object with updated fontSize
        const updatedStyle = { ...currentStyle };
        updatedStyle.fontSize = fontSize;
        this._textComponent.style = updatedStyle;
      }
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      AntiBetValueFontSizeBehaviorConfig,
      AntiBetValueFontSizeBehavior,
      "antiBetValueFontSizeBehavior"
    )
  );
}
