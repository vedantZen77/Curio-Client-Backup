namespace Zen.Slots.Jackpot {
  /**
   * Represents the current state of the jackpot and its token progression.
   */
  export interface IJackpotContext {
    /** Current growth tier of the jackpot (e.g., 0 = base, 1 = next tier, etc.). */
    jackpotGrowthTier: number;

    /** Number of tokens that have already been deposited into the jackpot pot. */
    numberTokensDeposited: number;

    /** Indices of tokens that have been awarded but not yet deposited. */
    awardedTokenIndices: number[];
  }
}
