module Game {
  /**
   * Builds actions to wait for the countup to complete if it hasn't already.
   */
  export class AwaitCountUpCompletionActionBuilder extends Zen.BaseActionBuilder {
    public constructor() {
      super();

      this.addBuildConditions(
        new Zen.DataKeyEvaluator(
          Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE,
          true
        )
      );
    }

    public buildOnConditionsPass(): void {
      this.put(
        new Zen.Console.SpinButtonChangeStateAction(
          Zen.Console.SpinButtonStates.STATE_DISABLED
        )
      );

      this.put(
        new Zen.MessageListenAction(
          Zen.Slots.WinPresentationMessage.COUNT_UP_DONE
        )
      );

      this.put(
        new Zen.TimerSecondsAction(
          "CountUpHold",
          Zen.Engine.getConfigSetting("winInterruptViaSpinHoldTime", 0.0)
        )
      );
    }
  }
}
