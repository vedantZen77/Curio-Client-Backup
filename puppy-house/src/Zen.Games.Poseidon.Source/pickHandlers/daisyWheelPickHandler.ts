module Game {
  /**
   * A pick bonus handler that displays a daisy wheel animation if the pick takes too long.
   */
  export class DaisyWheelPickHandler
    extends Zen.BaseSubscribable
    implements Zen.PickBonus.IPickBonusPickHandler
  {
    private static _daisyWheelTimerName: string = "DaisyWheelOnPickHoldTime";

    // Delay before the daisy wheel appears (in milliseconds)
    protected _delayBeforeDaisyWheel: number;

    // Messages to send when daisy wheel starts
    protected _messagesOnDaisyWheelStart: Zen.MessagePackage[];

    // Signal emitted once the pick handling is complete
    public onPickHandlingComplete: Zen.BaseSignal = new Zen.BaseSignal();

    public type: string = "daisyWheelOnPick";

    /**
     * Reset an item to its default (unpicked) state. No-op here.
     */
    public onReset(item: Zen.PickBonus.PickBonusItem): void {
      // No reset logic implemented
    }

    /**
     * Called just before sending the pick request.
     * Starts a timer that triggers daisy wheel animation if response takes too long.
     */
    public onPrePick(item: Zen.PickBonus.PickBonusItem): void {
      Zen.TimerManager.startTimer(
        DaisyWheelPickHandler._daisyWheelTimerName,
        this._delayBeforeDaisyWheel,
        () => {
          Zen.Message.postPriority(
            Zen.DaisyWheelMessages.DAISY_WHEEL_ROTATION,
            true
          );
          Zen.Message.postPriority(Zen.DaisyWheelMessages.DAISY_WHEEL_ON);
          Zen.Message.postPackages(this._messagesOnDaisyWheelStart);
        }
      );
    }

    /**
     * Called after the pick is successfully made and the server responds.
     * Cancels the daisy wheel timer and emits a completion signal.
     */
    public onPick(
      item: Zen.PickBonus.PickBonusItem,
      pick: Zen.Slots.IBonusPick,
      immediate?: boolean
    ): void {
      if (
        Zen.TimerManager.timerExists(DaisyWheelPickHandler._daisyWheelTimerName)
      ) {
        Zen.TimerManager.stopTimer(DaisyWheelPickHandler._daisyWheelTimerName);
      }

      Zen.Message.postPriority(Zen.DaisyWheelMessages.DAISY_WHEEL_OFF);
      this.onPickHandlingComplete.emit();
    }

    /**
     * Applies configuration parameters from JSON config.
     */
    public applyParams(params: any): void {
      if (params.delayBeforeDaisyWheel === undefined) {
        throw new Zen.MissingConfigFieldError(
          this,
          "DaisyWheelPickHandler",
          "delayBeforeDaisyWheel"
        );
      }

      this._delayBeforeDaisyWheel = Number(params.delayBeforeDaisyWheel);
      this._messagesOnDaisyWheelStart = Zen.MessagePackage.fromJsonArray(
        params.messagesOnDaisyWheelStart
      );
    }
  }

  Zen.Factory.register(DaisyWheelPickHandler, "daisyWheelOnPick");
}
