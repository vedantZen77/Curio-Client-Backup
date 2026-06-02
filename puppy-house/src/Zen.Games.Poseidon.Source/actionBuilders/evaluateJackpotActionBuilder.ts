module Game {
  /**
   * Builds actions related to jackpot evaluation.
   */
  export class EvaluateJackpotActionBuilder extends Zen.BaseActionBuilder {
    public constructor(actionQueue?: Zen.IActionQueue) {
      super(actionQueue);
    }

    public buildOnConditionsPass(): void {
      const gameState: string = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      );

      switch (gameState) {
        case GameStates.BONUS_STARTED_BASE_GAME:
        case GameStates.BONUS_STARTED_FREE_SPINS:
          if (gameState === GameStates.BONUS_STARTED_BASE_GAME) {
            this.put(
              new Zen.Console.SpinButtonNowSpinningAction(
                Zen.Console.SpinButtonStates.STATE_DISABLED,
                undefined,
                true
              )
            );
          }

          this.put(new ApplyGameTimingAction("delayBeforeJackpot"));

          this.put(
            new Zen.MessagePostAction(
              Zen.Slots.Jackpot.JackpotMessages.START_JACKPOT,
              { jackpotIndex: undefined, winAmount: undefined }
            )
          );
          break;

        default:
          this.put(
            new Zen.MessagePostAction(
              Zen.Slots.Jackpot.JackpotMessages.START_JACKPOT,
              undefined
            )
          );
          break;
      }
    }
  }
}
