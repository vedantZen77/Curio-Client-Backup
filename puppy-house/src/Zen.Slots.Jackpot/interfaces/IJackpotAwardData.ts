namespace Zen.Slots.Jackpot {
  /**
   * Represents the data for a jackpot that has been awarded.
   */
  export interface IJackpotAwardData {
    /** Identifier of the jackpot tier that was won (e.g., "GRAND", "MAJOR"). */
    jackpotIndex: string;

    /** The amount won for the awarded jackpot. */
    winAmount: number;
  }
}
