module Game {
  /**
   * Sets up a one-time listener so that as soon as the Base->Free Spins transition completes,
   * the Free Spins option menu is shown immediately (without waiting for the rest of the queue).
   */
  export class PrepareShowOnFsTransitionCompleteAction extends Zen.BaseAction {
    public execute(): void {
      let completionSubId: number;
      let earlyFadeInSubId: number;
      const showOnce = (): void => {
        // Prevent duplicate handling
        if (completionSubId !== undefined) {
          Zen.MessagePublisher.unsubscribe(completionSubId);
          completionSubId = undefined;
        }
        if (earlyFadeInSubId !== undefined) {
          Zen.MessagePublisher.unsubscribe(earlyFadeInSubId);
          earlyFadeInSubId = undefined;
        }

        // Mark the menu active and show it immediately
        Zen.DataManager.setValue<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE,
          true
        );
        Zen.Message.postPriority("Game.FreeSpinsOptionMenu.Operations.SHOW");
        Zen.Message.postPriority("SHOW_FREE_SPINS_OPTION_MENU");
      };

      const onAnyTrigger = (msg: Zen.IMessage): boolean => {
        showOnce();
        return true;
      };

      // Subscribe to the completion of the free spins choice transition.
      // For choice menu, we wait for the full transition to complete (no early fade-in message).
      completionSubId = Zen.MessagePublisher.subscribe(
        Game.Transition.Notifications.ON_TRANSITION_TO_FREE_SPINS_CHOICE_COMPLETED,
        onAnyTrigger
      );

      this.complete();
    }
  }
}
