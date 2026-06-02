namespace Zen.Slots.Jackpot {
  /**
   * Configuration for the jackpot award presentation.
   * Defines timing, animations, and assets used during the reveal and award sequence.
   */
  export interface IJackpotAwardConfig {
    /** Delay (in ms) before removing the jackpot award screen after animation completes. */
    awardScreenLingerTime?: number;

    /**
     * Animation component name used for the reveal or anticipation leading to the award.
     * If omitted, an external component is expected to handle the presentation.
     */
    revealAnimatorName?: string;

    /** Animation component name used to display the final jackpot award. */
    awardAnimatorName: string;

    /**
     * Asset set name containing the jackpot award visuals.
     * If not set, assumes assets are preloaded externally.
     */
    assetSetName?: string;

    /** Duration (in ms) for fading out the reveal animator after the award is shown. */
    revealFadeOutDuration?: number;

    /** Duration (in ms) for fading out the final award animator. */
    awardFadeOutDuration?: number;
  }
}
