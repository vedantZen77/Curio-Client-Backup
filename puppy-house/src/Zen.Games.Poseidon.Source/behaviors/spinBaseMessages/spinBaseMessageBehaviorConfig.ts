module Game {
  export class SpinBaseMessageBehaviorConfig
    extends Zen.BaseBehaviorConfig
    implements ISpinBaseMessageBehaviorConfig
  {
    public labelComponentName: string = "spinBaseMessageText";
    public idleMessageKeys: string[] = [];
    public goodLuckMessageKey: string = "Console_Message_GoodLuck";
    public spinStartMessages: string[] = [];
    public spinStopMessages: string[] = [];
    public baseOnMessages: string[] = [];
    public nonBaseMessages: string[] = [];
    public overlayShowMessages: string[] = [];
    public overlayHideMessages: string[] = [];
    public messageCycleOrder: string[] = [];

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);

      this.labelComponentName =
        jsonConfiguration?.labelComponentName || "spinBaseMessageText";

      this.idleMessageKeys = this.copyArray(jsonConfiguration?.idleMessageKeys);
      if (!this.idleMessageKeys.length) {
        this.idleMessageKeys = [
          "Console_Message_HoldSpace",
          "Console_Message_SpinToWin",
          "Console_Message_PlaceYourBets",
        ];
      }

      this.goodLuckMessageKey =
        jsonConfiguration?.goodLuckMessageKey || "Console_Message_GoodLuck";

      this.spinStartMessages = this.copyArray(
        jsonConfiguration?.spinStartMessages,
        [Zen.Slots.ReelMessage.SPIN_START]
      );
      this.spinStopMessages = this.copyArray(
        jsonConfiguration?.spinStopMessages,
        [Zen.Slots.ReelMessage.SPIN_STOP]
      );

      this.baseOnMessages = this.copyArray(jsonConfiguration?.baseOnMessages, [
        Zen.Console.ConsoleStateMessage.CONSOLE_STATE_BASE,
      ]);
      this.nonBaseMessages = this.copyArray(
        jsonConfiguration?.nonBaseMessages,
        [
          Zen.Console.ConsoleStateMessage.CONSOLE_STATE_FREESPINS,
          Zen.Console.ConsoleStateMessage.CONSOLE_STATE_PICKS,
        ]
      );

      this.overlayShowMessages = this.copyArray(
        jsonConfiguration?.overlayShowMessages,
        [
          "SHOW_CONSOLE_MENU",
          "SHOW_SETTINGS_PANEL",
          "SHOW_AUTOPLAY_PANEL",
          "SHOW_BET_PANEL",
          "SHOW_REELBET_PANEL",
          "SimplifiedPaytableManager.Open",
          "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU",
        ]
      );

      this.overlayHideMessages = this.copyArray(
        jsonConfiguration?.overlayHideMessages,
        [
          "HIDE_CONSOLE_MENU",
          "SimplifiedPaytableManager.Close",
          "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU",
        ]
      );

      this.messageCycleOrder = this.copyArray(
        jsonConfiguration?.messageCycleOrder,
        [],
        false
      );
    }

    private copyArray(
      values: any,
      fallback: string[] = [],
      useFallbackWhenEmpty: boolean = true
    ): string[] {
      if (!Array.isArray(values)) {
        return fallback.slice();
      }

      const result: string[] = [];
      for (const item of values) {
        if (Zen.Utilities.exists(item)) {
          result.push(String(item));
        }
      }

      if (result.length === 0 && fallback.length > 0 && useFallbackWhenEmpty) {
        return fallback.slice();
      }

      return result;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      SpinBaseMessageBehaviorConfig,
      SpinBaseMessageBehavior,
      "Game.SpinBaseMessageBehavior"
    )
  );
}
