/// <reference path="../../../Zen.Slots/src/dataTypes/packets/bonusGame/freeSpinsChoiceRequest.ts" />
/// <reference path="../../../Zen.Slots/src/dataTypes/messages.ts" />
/// <reference path="../../../Zen.Slots/src/enums/gameplay/requestTypes.ts" />
/// <reference path="../../data/gameDataContainer.ts" />

module Game {
  /**
   * Handles the selection of a free spins option and sends the request to the server.
   * Similar to how PickBonusManager handles pick selections.
   * Plays the "Over" animation on the selected button before sending the request.
   */
  export class HandleFreeSpinsChoiceSelectionAction extends Zen.BaseAction {
    private static readonly INTERNAL_MESSAGE_ACTION_ALLOWED: string =
      "INTERNAL:Game.HandleFreeSpinsChoiceSelectionAction.ACTION_ALLOWED";
    private static readonly OVER_ANIMATION_SECONDS: number = 2;

    private _selectedPickIndex: number;
    private _subscriptionId: number;
    private _actions: Zen.IActionQueue;
    private _requestSent: boolean = false;

    /**
     * Creates a new instance of this action.
     * @param selectedPickIndex The index of the selected option (0-7). If undefined, will be retrieved from data manager.
     */
    public constructor(selectedPickIndex?: number) {
      super();
      this._selectedPickIndex = selectedPickIndex;
      this._actions = new Zen.ActionQueue("HandleFreeSpinsChoiceSelection");
    }

    /**
     * Allows callers (e.g. ShowFreeSpinsOptionMenuAction) to inject the
     * player’s selection before this action executes.
     */
    public setSelectedPickIndex(pickIndex: number): void {
      this._selectedPickIndex = pickIndex;
    }

    public destroy(): void {
      if (this._subscriptionId !== undefined) {
        Zen.MessagePublisher.unsubscribe(this._subscriptionId);
        this._subscriptionId = undefined;
      }
      if (this._actions !== undefined) {
        this._actions.clear();
        this._actions.destroy();
        this._actions = undefined;
      }
      super.destroy();
    }

    public execute(): void {
      this._requestSent = false;

      // If pickIndex was not provided, retrieve it from data manager
      if (this._selectedPickIndex === undefined) {
        this._selectedPickIndex = Zen.DataManager.getValue<number>(
          Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX
        );
        if (
          this._selectedPickIndex === undefined ||
          this._selectedPickIndex < 0 ||
          this._selectedPickIndex > 7
        ) {
          console.warn(
            "[FREE SPINS CHOICE SELECTION] Invalid pickIndex from data manager, defaulting to 0"
          );
          this._selectedPickIndex = 0;
        }
      }

      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] ========================================"
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Selected Pick Index:",
      //   this._selectedPickIndex
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] ========================================"
      // );

      // Play the "Over" animation on the selected button before sending request
      const componentName = `freeSpinsOptionMenu_Selection_${this._selectedPickIndex}`;
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Playing Over animation on component:",
      //   componentName
      // );

      // Find the component and play the Over animation
      this._actions.add(
        new Zen.CallbackAction(() => {
          // Search through active levels to find the component
          let component: Zen.SpineAnimationComponent;
          for (const level of Zen.LevelManager.getActiveLevels()) {
            component = level.getComponentByName<Zen.SpineAnimationComponent>(
              componentName
            );
            if (component !== undefined) {
              break;
            }
          }

          if (component === undefined) {
            console.warn(
              `[FREE SPINS CHOICE SELECTION] Component ${componentName} not found in any active level, skipping animation`
            );
            return;
          }

          // Check if the Over animation exists
          if (!component.hasAnimation("Over")) {
            console.warn(
              `[FREE SPINS CHOICE SELECTION] Over animation not found on ${componentName}, skipping animation`
            );
            return;
          }

          // Play the "Over" animation but do not block the request flow.
          component.findAndPlay("Over", false, undefined, 0);
        })
      );

      // Wait for the Over animation duration (non-blocking on completion callbacks).
      this._actions.add(
        new Zen.TimerSecondsAction(
          "FreeSpinsChoiceOverDelay",
          HandleFreeSpinsChoiceSelectionAction.OVER_ANIMATION_SECONDS
        )
      );
      this._actions.add(new Zen.CallbackAction(() => this.sendRequest()));

      this._actions.execute();
    }

    /**
     * Sends the free spins choice request to the server after animation completes
     */
    private sendRequest(): void {
      if (this._requestSent) {
        return;
      }
      this._requestSent = true;

      // Request permission from Titan (Casino Adapter) before sending the request
      let parcel = new Zen.Slots.GameplayRequest();
      parcel.currentOffer = Zen.DataManager.getValue<string>(
        Zen.Slots.BetData.OFFER_ID
      );
      parcel.requestType = Zen.Slots.RequestType.FREE_SPINS_CHOICE;
      parcel.wager = 0;
      parcel.actionAllowedMessage =
        HandleFreeSpinsChoiceSelectionAction.INTERNAL_MESSAGE_ACTION_ALLOWED;

      // Subscribe to the action allowed message
      this._subscriptionId = Zen.MessagePublisher.subscribe(
        HandleFreeSpinsChoiceSelectionAction.INTERNAL_MESSAGE_ACTION_ALLOWED,
        this.onActionAllowed.bind(this)
      );

      // Request permission
      Zen.Message.postPriority(
        Zen.Slots.GameplayMessage.REQUEST_ACTION,
        parcel
      );
    }

    /**
     * Message handler for when the action is approved by Titan
     */
    private onActionAllowed(msg: Zen.IMessage): boolean {
      if (this._subscriptionId !== undefined) {
        Zen.MessagePublisher.unsubscribe(this._subscriptionId);
        this._subscriptionId = undefined;
      }

      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Action allowed, sending request to server"
      // );

      // Get the bonus game data (FreeSpinsChoice)
      const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue(
        Zen.Slots.BonusGameData.CURRENT_GAME
      );

      // Create the request
      const freeSpinsChoiceRequest = new Zen.Slots.FreeSpinsChoiceRequest();
      freeSpinsChoiceRequest.pickIndex = this._selectedPickIndex;
      freeSpinsChoiceRequest.bonusGame = bonusGame?.id ?? "FreeSpinsChoice";

      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] ========================================"
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Selected Pick Index:",
      //   this._selectedPickIndex
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Bonus Game:",
      //   freeSpinsChoiceRequest.bonusGame
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] Request Data:",
      //   JSON.stringify(freeSpinsChoiceRequest, null, 2)
      // );
      // console.log(
      //   "[FREE SPINS CHOICE SELECTION] ========================================"
      // );

      // Send the request to the server
      Zen.ServerManager.sendRequest(
        Zen.Slots.Messages.REQUEST_FREE_SPINS_CHOICE,
        freeSpinsChoiceRequest
      );

      // Complete the action
      this.complete();

      return true;
    }
  }
}
