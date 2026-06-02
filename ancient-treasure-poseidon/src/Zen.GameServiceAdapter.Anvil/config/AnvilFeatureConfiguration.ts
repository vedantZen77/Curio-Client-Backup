module Zen.GameServiceAdapter {
  /**
   * Feature configuration data container, specific for Anvil
   */
  export class AnvilFeatureConfiguration extends ASFFeatureConfiguration {
    /**
     * Contains information about how the cascade parsing should function for "maxways" games.
     */
    public maxwaysInfo: IMaxwaysInfo;

    /**
     * TRUE if the game has a "feature wheel"
     */
    public hasFeatureWheel: boolean = false;

    /**
     * (Optional) The names of bonus games which are eligible to win progressives. When bonus games are parsed,
     * if the bonus is complete, there are progressive winnings, and the bonus's name is in this array, it will
     * have the progressive winnings added to its win amount.
     */
    public bonusesEligibleForProgressiveWins: string[];

    /**
     * Populate this container with a configuration provided as a JSON object
     * @param json The JSON configuration
     */
    public constructor(json: any) {
      super(json);

      if (Utilities.exists(json)) {
        if (Utilities.exists(json.hasFeatureWheel)) {
          this.hasFeatureWheel = Boolean(json.hasFeatureWheel);
        }

        this.maxwaysInfo = json.maxwaysInfo;
        this.bonusesEligibleForProgressiveWins =
          json.bonusesEligibleForProgressiveWins;
      }
    }
  }
}
