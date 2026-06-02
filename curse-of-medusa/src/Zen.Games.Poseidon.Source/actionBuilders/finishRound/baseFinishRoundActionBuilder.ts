/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Base class action builder for round completion handling.
   */
  export abstract class BaseFinishRoundActionBuilder extends Zen.BaseActionBuilder {
    protected _roundContext: FinishRoundContext;

    /**
     * Constructor sets up the round context.
     */
    public constructor(roundContext: FinishRoundContext) {
      super();
      this._roundContext = roundContext;
    }

    /**
     * Clean up resources on destroy.
     */
    public destroy(): void {
      super.destroy();
      this._roundContext = undefined;
    }

    /**
     * Placeholder for derived classes to implement round-end logic.
     */
    protected buildOnConditionsPass(): void {
      // To be implemented by subclasses.
    }
  }
}
