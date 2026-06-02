module Zen.Slots {
  /**
   * When executed, appropriately enables or disables the rubbish bins for free games.
   * This checks auto play at the time of execution and appropriately enables/disables the bin.
   */
  export class freeGamesPlayLaterButtonAction extends Zen.BaseAction {
    /**
     * Creates a new free games rubbish action.
     * @deprecated
     * This logic is now handled in `FreeGamesAction` and shouldn't be needed independently.  If
     * a case arises for a game in which the logic of this action is needed independently from
     * `FreeGamesAction` then consideration should be taken to handle that case through the free
     * games logic and still not require this action.
     */
    public constructor() {
      // This is required since BaseAction's constructor is protected.
      super();
    }

    /**
     * Executes this action.
     */
    public execute(): void {
      let playLaterButtonAllowed: boolean = Zen.DataManager.getValue<boolean>(
        FreeGamesDataKey.FREEGAMES_IS_PLAY_LATER_BUTTON_ALLOWED
      );
      Zen.Message.post(
        playLaterButtonAllowed
          ? FreeGamesMessage.PLAY_LATER_BUTTON_SHOW
          : FreeGamesMessage.PLAY_LATER_BUTTON_HIDE
      );

      // Complete
      this.complete();
    }
  }
}
