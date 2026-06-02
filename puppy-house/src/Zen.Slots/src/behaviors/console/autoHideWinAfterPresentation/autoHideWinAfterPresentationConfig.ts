module Zen.Console {

    export class AutoHideWinAfterPresentationConfig extends Zen.BaseBehaviorConfig {
      // Seconds to wait before hiding for normal/quick spins
      public normalHideSeconds: number = 1.5;

      // Seconds to wait before hiding for turbo
      public turboHideSeconds: number = 0.5;

      // Seconds to wait before hiding for forced turbo
      public holdTurboHideSeconds: number = 0.6;

      // Messages that indicate presentation ended and should start hide timer
      public triggerMessages: string[] = [
        "Config.BigWin.Notifications.ON_GENERIC_BIG_WIN_COUNTING_COMPLETE",
        "${Game.BigWin.Operations.DO_FADE_OUT}",
        "${Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR}",
        "${Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE}",
      ];

      // Messages that should immediately hide the containers
      public immediateHideMessages: string[] = [
        "GAME_START_ROUND",
        "${Zen.Slots.FinancialMessage.BET_CHANGED}",
        "${Zen.Slots.BetMessages.BET_UPDATED}",
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}",
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY}",
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN}",
        "${Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL}",
      ];

      public populateFromJson(jsonConfiguration: any): void {
        super.populateFromJson(jsonConfiguration);
        if (Zen.Utilities.exists(jsonConfiguration.definition)) {
          const def = jsonConfiguration.definition;
          if (Zen.Utilities.exists(def.normalHideSeconds)) {
            this.normalHideSeconds = Number(def.normalHideSeconds);
          }
          if (Zen.Utilities.exists(def.turboHideSeconds)) {
            this.turboHideSeconds = Number(def.turboHideSeconds);
          }
          if (Zen.Utilities.exists(def.holdTurboHideSeconds)) {
            this.holdTurboHideSeconds = Number(def.holdTurboHideSeconds);
          }
          if (Zen.Utilities.exists(def.triggerMessages)) {
            this.triggerMessages = def.triggerMessages;
          }
          if (Zen.Utilities.exists(def.immediateHideMessages)) {
            this.immediateHideMessages = def.immediateHideMessages;
          }
        }
      }
    }

}
