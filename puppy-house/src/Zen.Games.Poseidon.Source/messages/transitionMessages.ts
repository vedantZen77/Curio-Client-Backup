module Game.Transition {
  /**
   * Game feature transition operations.
   */
  export enum Operations {
    /**
     * Triggers the transition from BaseGame to FreeSpinsChoice (7 option menu).
     */
    DO_TRANSITION_TO_FREE_SPINS_CHOICE = "Game.Transition.Operations.DO_TRANSITION_TO_FREE_SPINS_CHOICE",

    /**
     * Triggers the transition from FreeSpinsChoice to FreeSpins (after option selection).
     */
    DO_TRANSITION_TO_FREE_SPINS = "Game.Transition.Operations.DO_TRANSITION_TO_FREE_SPINS",

    /**
     * Triggers the transition to free spins choice menu in the case of a refresh into the feature.
     */
    DO_REFRESH_TO_FREE_SPINS_CHOICE = "Game.Transition.Operations.DO_REFRESH_TO_FREE_SPINS_CHOICE",

    /**
     * Triggers the transition to free spins in the case of a refresh into the feature.
     */
    DO_REFRESH_TO_FREE_SPINS = "Game.Transition.Operations.DO_REFRESH_TO_FREE_SPINS",

    /**
     * Triggers the transition to super free spins during the normal transition path.
     */
    DO_TRANSITION_TO_SUPER_FREE_SPINS = "Game.Transition.Operations.DO_TRANSITION_TO_SUPER_FREE_SPINS",

    /**
     * Triggers the transition to max free spins during the normal transition path.
     */
    DO_TRANSITION_TO_MAX_FREE_SPINS = "Game.Transition.Operations.DO_TRANSITION_TO_MAX_FREE_SPINS",

    /**
     * Triggers the transition to super free spins in the case of a refresh into the feature.
     */
    DO_REFRESH_TO_SUPER_FREE_SPINS = "Game.Transition.Operations.DO_REFRESH_TO_SUPER_FREE_SPINS",

    /**
     * Triggers the transition to max free spins in the case of a refresh into the feature.
     */
    DO_REFRESH_TO_MAX_FREE_SPINS = "Game.Transition.Operations.DO_REFRESH_TO_MAX_FREE_SPINS",

    /**
     * Triggers the transition to bonus choice in the case of a refresh into the feature.
     */
    DO_REFRESH_TO_BONUS_CHOICE = "Game.Transition.Operations.DO_REFRESH_TO_BONUS_CHOICE",

    /**
     * Plays the award summary sequence after free spins.
     */
    DO_PLAY_FREE_SPINS_SUMMARY = "Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY",

    /**
     * Snaps to the award summary sequence after free spins for refresh cases.
     */
    DO_PLAY_FREE_SPINS_SUMMARY_REFRESH = "Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH",

    /**
     * Plays the award summary sequence after free spins with no win.
     */
    DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN = "Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN",

    /**
     * Snaps to the award summary sequence after free spins for refresh case with no win.
     */
    DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN = "Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN",

    /**
     * Plays the award summary sequence outro after free spins.
     */
    DO_PLAY_FREE_SPINS_SUMMARY_OUTRO = "Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO",

    /**
     * Triggers the transition to base game from free spins.
     */
    DO_TRANSITION_TO_BASE = "Game.Transition.Operations.DO_TRANSITION_TO_BASE",

    /**
     * Triggers the transition to bonus choice.
     */
    DO_TRANSITION_TO_BONUS_CHOICE = "Game.Transition.Operations.DO_TRANSITION_TO_BONUS_CHOICE",

    /**
     * Triggers the transition to the jackpot pick bonus.
     */
    DO_TRANSITION_TO_PICK_BONUS = "Game.Transition.Operations.DO_TRANSITION_TO_PICK_BONUS",

    /**
     * Triggers a snap into the jackpot pick bonus state in the case of refreshing into the feature.
     */
    DO_REFRESH_TO_PICK_BONUS = "Game.Transition.Operations.DO_REFRESH_TO_PICK_BONUS",

    /**
     * Plays the award summary sequence after the jackpot pick bonus.
     */
    DO_PLAY_PICK_BONUS_SUMMARY = "Game.Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY",

    /**
     * Snaps to the award summary sequence after pick bonus for refresh cases.
     */
    DO_PLAY_PICK_BONUS_SUMMARY_REFRESH = "Game.Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_REFRESH",

    /**
     * Plays the award summary sequence outro after the jackpot pick bonus.
     */
    DO_PLAY_PICK_BONUS_SUMMARY_OUTRO = "Game.Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_OUTRO",

    /**
     * Triggers the transition from the jackpot pick bonus.
     * This can exit into either base game or free spins based on which feature the pick bonus was triggered from.
     */
    DO_TRANSITION_FROM_PICK_BONUS = "Game.Transition.Operations.DO_TRANSITION_FROM_PICK_BONUS",

    /**
     * Signals to the game that it should resolve the currently active pick bonus.
     */
    DO_FINISH_PICK_BONUS_ROUND = "Game.Transition.Operations.DO_FINISH_PICK_BONUS_ROUND",

    /**
     * Sets the award value displayed on the summary screen.
     */
    DO_SET_SUMMARY_AWARD_TEXT = "Game.Transition.Operations.DO_SET_SUMMARY_AWARD_TEXT",

    /**
     * Shows the retrigger award.
     */
    DO_SET_RETRIGGER_TEXT = "Game.Transition.Operations.DO_SET_RETRIGGER_TEXT",

    /**
     * Shows the retrigger award.
     */
    DO_FREE_SPINS_RETRIGGER = "Game.Transition.Operations.DO_FREE_SPINS_RETRIGGER",

    /**
     * Sets the multiplier text to display.
     */
    DO_SET_MULTIPLIER_TEXT = "Game.Transition.Operations.DO_SET_MULTIPLIER_TEXT",

    /**
     * Shows the multiplier popup.
     */
    DO_SHOW_MULTIPLIER = "Game.Transition.Operations.DO_SHOW_MULTIPLIER",

    /**
     * Shows the free spins summary intro modal after countup completes.
     */
    DO_SHOW_FREE_SPINS_SUMMARY_MODAL = "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",

    /**
     * Shows the free spins summary modal when win is 0.
     */
    DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN = "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",

    /**
     * Triggers sending the auto-resolve FreeSpinsChoice request with pickIndex=8
     * when MaxBuyFlag=1 (Mystery→Max auto-resolve).
     */
    DO_SEND_AUTO_RESOLVE_FREE_SPINS_CHOICE_REQUEST = "Game.Transition.Operations.DO_SEND_AUTO_RESOLVE_FREE_SPINS_CHOICE_REQUEST",
  }

  /**
   * Game feature transition notifications.
   */
  export enum Notifications {
    /**
     * Sent to indicate that the transition to base game has completed.
     */
    ON_TRANSITION_TO_BASE_COMPLETED = "Game.Transition.Notifications.ON_TRANSITION_TO_BASE_COMPLETED",

    /**
     * Indicates that the award summary sequence has begun for a feature.
     */
    ON_PLAY_SUMMARY = "Game.Transition.Notifications.ON_PLAY_SUMMARY",

    /**
     * Indicates that we refreshed into the award summary sequence for a feature.
     */
    ON_PLAY_SUMMARY_REFRESH = "Game.Transition.Notifications.ON_PLAY_SUMMARY_REFRESH",

    /**
     * Indicates that the award summary outro sequence has begun for a feature.
     */
    ON_PLAY_SUMMARY_OUTRO = "Game.Transition.Notifications.ON_PLAY_SUMMARY_OUTRO",

    /**
     * Indicates that the triggering symbols are being presented when entering free spins.
     */
    ON_PRESENT_TRIGGER_SYMBOLS = "Game.Transition.Notifications.ON_PRESENT_TRIGGER_SYMBOLS",

    /**
     * Play bonus trigger sound only when 3+ scatters land in base (transition to FS choice).
     * Not posted when transitioning from FS choice to FS after player pick.
     */
    ON_PLAY_BONUS_TRIGGER_SOUND = "Game.Transition.Notifications.ON_PLAY_BONUS_TRIGGER_SOUND",

    /**
     * Sent to indicate that the transition to free spins choice menu has completed.
     */
    ON_TRANSITION_TO_FREE_SPINS_CHOICE_COMPLETED = "Game.Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_CHOICE_COMPLETED",

    /**
     * Sent to indicate that the transition to free spins has completed.
     */
    ON_TRANSITION_TO_FREE_SPINS_COMPLETED = "Game.Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_COMPLETED",

    /**
     * Sent to indicate that the transition into the jackpot pick bonus has completed.
     */
    ON_TRANSITION_TO_PICK_BONUS_COMPLETED = "Game.Transition.Notifications.ON_TRANSITION_TO_PICK_BONUS_COMPLETED",

    /**
     * Sent at the end of the pick bonus, just prior to the summary, to ensure the pot collect is visible.
     */
    ON_RESET_POT_COLLECT = "Game.Transition.Notifications.ON_RESET_POT_COLLECT",

    /**
     * Sent to indicate that the transition out of the jackpot pick bonus has completed.
     */
    ON_TRANSITION_FROM_PICK_BONUS_COMPLETED = "Game.Transition.Notifications.ON_TRANSITION_FROM_PICK_BONUS_COMPLETED",

    /**
     * Sent when the retrigger award presentation has completed.
     */
    ON_FREE_SPINS_RETRIGGER_COMPLETE = "Game.Transition.Notifications.ON_FREE_SPINS_RETRIGGER_COMPLETE",

    /**
     * Sent when the multiplier popup presentation has completed.
     */
    ON_MULTIPLIER_COMPLETE = "Game.Transition.Notifications.ON_MULTIPLIER_COMPLETE",
  }
}
