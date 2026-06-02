/// <reference path="../../../Zen/src/behaviors/baseBehavior.ts" />
/// <reference path="../../../Zen/src/ui/controls/button/uiButton.ts" />
/// <reference path="../../data/gameDataContainer.ts" />

module Game {
  /**
   * Behavior that listens to button click messages from FreeSpinsOptionMenu buttons
   * and sets the selected pickIndex in the data manager.
   */
  export class SetFreeSpinsChoicePickIndexBehavior extends Zen.BaseBehavior {
    /**
     * Performs initialization and linking routines on this behavior.
     */
    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      // Subscribe to button-specific click messages for all 8 buttons
      // UIButton posts messages like: "BUTTON_CLICKED:freeSpinsOptionMenu_Btn_0"
      for (let i = 0; i < 8; i++) {
        const buttonName = `freeSpinsOptionMenu_Btn_${i}`;
        const messageCode = `${Zen.UIButton.BUTTON_CLICKED}:${buttonName}`;

        // Use inherited subscribe method which manages subscriptions automatically
        this.subscribe(messageCode, (msg: Zen.IMessage): boolean => {
          // Extract pickIndex from button name and set it in data manager
          Zen.DataManager.setValue<number>(
            Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX,
            i
          );
          // console.log(
          //   `[SET FREE SPINS CHOICE PICK INDEX] Button ${buttonName} clicked, set pickIndex to ${i}`
          // );
          return false; // Don't consume the message
        });
      }

      // Also subscribe to the generic ON_OPTION_SELECTED message
      // and try to extract pickIndex from the message sender's name
      this.subscribe(
        "Game.FreeSpinsOptionMenu.Notifications.ON_OPTION_SELECTED",
        (msg: Zen.IMessage): boolean => {
          let pickIndex: number = -1;

          // Try to extract from message sender's name
          if (msg.from && msg.from.name) {
            const buttonName = msg.from.name;
            const match = buttonName.match(/freeSpinsOptionMenu_Btn_(\d+)/);
            if (match && match[1]) {
              pickIndex = parseInt(match[1], 10);
            }
            // console.log("pickIndex", pickIndex);
          }

          // Fallback: try to extract from message parcel if it's a number
          if (pickIndex === -1 && msg.parcel !== undefined) {
            if (typeof msg.parcel === "number") {
              pickIndex = msg.parcel;
            } else if (
              msg.parcel &&
              typeof msg.parcel === "object" &&
              "pickIndex" in msg.parcel
            ) {
              pickIndex = (msg.parcel as any).pickIndex;
            }
          }

          if (pickIndex >= 0 && pickIndex <= 7) {
            Zen.DataManager.setValue<number>(
              Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX,
              pickIndex
            );
            // console.log(
            //   `[SET FREE SPINS CHOICE PICK INDEX] ON_OPTION_SELECTED received, set pickIndex to ${pickIndex}`
            // );
          }

          return false; // Don't consume the message
        }
      );
    }

    /**
     * Clones this behavior.
     */
    public clone(): Zen.IBehavior {
      return new SetFreeSpinsChoicePickIndexBehavior(this._config);
    }
  }
}
