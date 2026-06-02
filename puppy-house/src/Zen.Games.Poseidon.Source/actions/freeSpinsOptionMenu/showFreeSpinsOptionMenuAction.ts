/// <reference path="handleFreeSpinsChoiceSelectionAction.ts" />
/// <reference path="waitForFreeSpinsOptionSelectionAction.ts" />

module Game {
  /**
   * Presents the Free Spins option menu in the FREE_SPINS_CHOICE_STARTED state,
   * waits for a selection, then sends a request to the server with the selected option.
   * The server will respond with FREE_SPINS_CHOICE state, which then transitions to FREE_SPINS.
   */
  export class ShowFreeSpinsOptionMenuAction extends Zen.BaseAction {
    private _actions: Zen.IActionQueue;
    private _selectedPickIndex: number;
    private _handleSelectionAction: HandleFreeSpinsChoiceSelectionAction;

    public constructor() {
      super();
      this._actions = new Zen.ActionQueue("ShowFreeSpinsOptionMenu");
      /* DEBUG_START */
      this._actions.attachLogger(new Zen.ActionLogger(this._actions));
      /* DEBUG_END */
    }

    public destroy(): void {
      if (this._actions !== undefined) {
        this._actions.clear();
      }
      super.destroy();
    }

    public execute(): void {
      this._handleSelectionAction = new HandleFreeSpinsChoiceSelectionAction(
        undefined
      );

      // Reset any previous selection and mark the menu active to prevent spins.
      this._actions.add(
        new Zen.SetDataAction<number>(
          Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX,
          -1
        )
      );
      this._actions.add(
        new Zen.SetDataAction<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE,
          true
        )
      );

      // Show the option menu and overlay
      this._actions.add(
        new Zen.MessagePostAction(
          "Game.FreeSpinsOptionMenu.Operations.SHOW",
          undefined,
          true
        )
      );
      this._actions.add(
        new Zen.MessagePostAction(
          "SHOW_FREE_SPINS_OPTION_MENU",
          undefined,
          true
        )
      );

      // Wait for the selection message and capture the pick index immediately.
      const waitForSelectionAction =
        new WaitForFreeSpinsOptionSelectionAction();
      this._actions.add(waitForSelectionAction);
      this._actions.add(
        new Zen.CallbackAction(() => {
          const pickIndex = waitForSelectionAction.selectedPickIndex;
          if (pickIndex !== undefined && pickIndex >= 0 && pickIndex <= 7) {
            this._selectedPickIndex = pickIndex;
            // console.log(
            //   "[SHOW FREE SPINS OPTION MENU] Captured pickIndex:",
            //   this._selectedPickIndex
            // );
            this._handleSelectionAction.setSelectedPickIndex(
              this._selectedPickIndex
            );
          } else {
            // console.warn(
            //   "[SHOW FREE SPINS OPTION MENU] Selection action returned invalid pickIndex:",
            //   pickIndex
            // );
            this._selectedPickIndex = 0;
          }
        })
      );

      // Send request to server with the selected option using the handler
      // The handler will retrieve pickIndex from data manager if not provided
      this._actions.add(this._handleSelectionAction);

      // Complete the action after the queue completes
      this._actions.add(new Zen.CallbackAction(this.complete.bind(this)));

      this._actions.execute();
    }
  }
}
