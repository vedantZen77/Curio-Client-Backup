/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Base class for handling completion of a pick bonus round.
   */
  export abstract class BaseFinishPickBonusActionBuilder extends Zen.BaseActionBuilder {
    protected _roundContext: FinishBonusContext;

    constructor(roundContext: FinishBonusContext) {
      super();
      this._roundContext = roundContext;
    }

    public destroy(): void {
      super.destroy();
      this._roundContext = undefined;
    }
  }
}
