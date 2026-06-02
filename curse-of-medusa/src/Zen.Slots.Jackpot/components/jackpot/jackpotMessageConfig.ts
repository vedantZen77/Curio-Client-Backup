namespace Zen.Slots.Jackpot {
  /**
   * Configuration class for messages sent by the jackpot component at various stages.
   * Each message category can contain one or more message packages to post.
   */
  export class JackpotMessageConfig extends BaseConfig {
    /**
     * Optional fields representing different message categories.
     * These fields correspond to various jackpot presentation events.
     */
    private _optionalFields: string[] = [
      "onTokenAward", // When a token is awarded during play
      "onPotGrowth", // When the jackpot pot tier grows
      "onStart", // When the jackpot presentation starts
      "onReveal", // When the jackpot reveal animation starts
      "onAward", // When the jackpot final award screen is shown
      "onComplete", // When the jackpot sequence fully completes
      "onRemoveJackpotAward", // When the jackpot award value is removed from the screen
    ];

    /** The messages to post when a token is awarded */
    public onTokenAward: IMessagePackage[];

    /** The messages to post when the jackpot pot grows a tier */
    public onPotGrowth: IMessagePackage[];

    /** The messages to post when the jackpot presentation starts */
    public onStart: IMessagePackage[];

    /** The messages to post when the jackpot reveal animation starts */
    public onReveal: IMessagePackage[];

    /** The messages to post when the jackpot final award screen is presented */
    public onAward: IMessagePackage[];

    /** The messages to post when the jackpot presentation fully completes */
    public onComplete: IMessagePackage[];

    /** The messages to post when the jackpot award value is removed from the screen */
    public onRemoveJackpotAward: IMessagePackage[];

    /**
     * Constructor initializes the config from a JSON object.
     * @param jsonConfiguration The JSON config to populate from.
     */
    public constructor(jsonConfiguration: any) {
      super();
      this.populateFromJson(jsonConfiguration);
    }

    /**
     * Populates the message config fields from the given JSON configuration.
     * Converts each message category to message packages for consistency.
     * @param jsonConfiguration The JSON configuration object.
     */
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      // Retrieve optional fields if present in JSON.
      this.retrieveOptionalFields(jsonConfiguration, this._optionalFields);

      // Convert raw message arrays or objects into IMessagePackage instances.
      for (const messageCategory of this._optionalFields) {
        this.convertToPackages(messageCategory);
      }
    }

    /**
     * Converts raw message data under the given category into IMessagePackage instances.
     * @param messageCategory The message category name to convert.
     */
    private convertToPackages(messageCategory: string): void {
      let configObject = this as any;
      configObject[messageCategory] = MessagePackage.fromJsonArray(
        configObject[messageCategory]
      );
    }
  }
}
