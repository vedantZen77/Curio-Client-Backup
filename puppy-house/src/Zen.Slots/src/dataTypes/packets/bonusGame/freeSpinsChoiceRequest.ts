module Zen.Slots {
  /**
   * Interface for a free spins choice request
   */
  export class FreeSpinsChoiceRequest {
    /**
     * The name of the bonus game (FreeSpinsChoice)
     */
    public bonusGame?: string;

    /**
     * The index of the option being selected (0-7)
     */
    public pickIndex: number;
  }
}


