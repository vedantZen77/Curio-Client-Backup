namespace Zen.Slots.Jackpot {
  /**
   * Configuration interface defining animation names and prefixes used by the Jackpot component.
   */
  export interface IJackpotAnimations {
    // --- Tier-related animations ---

    /** Prefix for animation when the jackpot tier grows (e.g., "Grow_Tier1") */
    growAnimationPrefix?: string;

    /** Prefix for animation when setting the tier directly (e.g., "Tier_Tier1") */
    tierAnimationPrefix?: string;

    // --- Token deposit and trigger ---

    /** Name of animation for depositing a token into the pot ("Name" or "Name_RandomIndex") */
    depositAnimationName?: string;

    /** Animation name when the pot is triggered for a jackpot win */
    triggerAnimationName?: string;

    // --- Unlock and reveal sequences ---

    /** Animation played just before starting the award reveal */
    unlockAnimationName?: string;

    /**
     * Prefix for revealing the won jackpot award
     * Format: "Prefix_AwardID" or "Prefix_AwardID_RandomID"
     */
    revealPrefix?: string;

    /** Animation played to remove the reveal animator after showing the award */
    revealOutro?: string;

    // --- Award display and outro ---

    /** Prefix for showing the awarded jackpot prize (e.g., "Award_Bronze") */
    awardPrefix?: string;

    /** Animation played after the award has been displayed for its duration */
    awardOutro?: string;

    /** Animation played when a tease was shown but no jackpot was won */
    teaseOutro?: string;

    // --- Cleanup/reset ---

    /** Animation used to clear all tracks and fully reset the pot animator */
    clearAll?: string;
  }
}
