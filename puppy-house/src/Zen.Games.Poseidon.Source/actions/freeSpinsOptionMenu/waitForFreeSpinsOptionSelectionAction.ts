/// <reference path="../../../Zen/src/message/message.ts" />
/// <reference path="../../data/gameDataContainer.ts" />

module Game {
  /**
   * Action that waits for the Free Spins option menu selection message,
   * captures the pick index, and stores it for later usage.
   */
  export class WaitForFreeSpinsOptionSelectionAction extends Zen.BaseAction {
    private _subscriptionId: number;
    private _selectedPickIndex: number = -1;
    private _selectionCaptured: boolean = false;

    /**
     * The pick index that was captured when the message fired.
     */
    public get selectedPickIndex(): number {
      return this._selectedPickIndex;
    }

    public execute(): void {
      // Ensure previous selection is cleared before listening.
      this._selectedPickIndex = -1;
      this._selectionCaptured = false;

      // console.log(
      //   "[WAIT FS OPTION SELECTION] Executing - subscribing to ON_OPTION_SELECTED"
      // );
      this._subscriptionId = Zen.MessagePublisher.subscribe(
        "Game.FreeSpinsOptionMenu.Notifications.ON_OPTION_SELECTED",
        this.onOptionSelected.bind(this)
      );
      // console.log(
      //   "[WAIT FS OPTION SELECTION] Subscription active, subscriptionId:",
      //   this._subscriptionId
      // );
    }

    public destroy(): void {
      this.unsubscribeFromSelection();
      super.destroy();
    }

    /**
     * Handles incoming selection messages.
     */
    private onOptionSelected(msg: Zen.IMessage): boolean {
      // Spam-click safety: the picker can emit multiple ON_OPTION_SELECTED messages
      // in a single frame burst. We only want the first valid pick to drive the flow.
      if (this._selectionCaptured) {
        return true;
      }

      const pickIndex = this.extractPickIndex(msg);

      if (pickIndex === undefined || pickIndex < 0 || pickIndex > 7) {
        // console.warn(
        //   "[WAIT FS OPTION SELECTION] Received selection with invalid pickIndex",
        //   pickIndex,
        //   msg?.parcel
        // );
        return false;
      }

      // console.log("[WAIT FS OPTION SELECTION] First valid selection, pickIndex:", pickIndex);

      this._selectedPickIndex = pickIndex;
      // Latch after first valid pick so later duplicate clicks are ignored.
      this._selectionCaptured = true;

      Zen.DataManager.setValue<number>(
        Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX,
        pickIndex
      );

      this.unsubscribeFromSelection();

      // console.log("[WAIT FS OPTION SELECTION] Posting ON_SELECTION_SOUND_TRIGGER for audio");
      Zen.Message.postPriority(
        "Game.FreeSpinsOptionMenu.Notifications.ON_SELECTION_SOUND_TRIGGER"
      );

      this.complete();

      return true;
    }

    /**
     * Attempts to extract the pick index from the message parcel or sender name.
     */
    private extractPickIndex(msg: Zen.IMessage): number {
      if (msg?.parcel !== undefined) {
        if (typeof msg.parcel === "number") {
          return msg.parcel;
        } else if (
          typeof msg.parcel === "object" &&
          msg.parcel !== null &&
          "pickIndex" in msg.parcel
        ) {
          const parsed = parseInt((msg.parcel as any).pickIndex, 10);
          if (!isNaN(parsed)) {
            return parsed;
          }
        }
      }

      if (msg?.from && msg.from.name) {
        const match = msg.from.name.match(/freeSpinsOptionMenu_Btn_(\d+)/);
        if (match && match[1]) {
          const parsed = parseInt(match[1], 10);
          if (!isNaN(parsed)) {
            return parsed;
          }
        }
      }

      return undefined;
    }

    /**
     * Ensures we unsubscribe from the publisher when finished.
     */
    private unsubscribeFromSelection(): void {
      if (this._subscriptionId !== undefined) {
        Zen.MessagePublisher.unsubscribe(this._subscriptionId);
        this._subscriptionId = undefined;
      }
    }
  }
}
