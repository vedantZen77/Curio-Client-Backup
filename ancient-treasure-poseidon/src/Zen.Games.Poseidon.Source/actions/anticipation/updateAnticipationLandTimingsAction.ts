module Game {
  /**
   * Triggers a message to update anticipation land timings
   * if an anticipation result exists. Completes immediately.
   */
  export class UpdateAnticipationLandTimingsAction extends Zen.BaseAction {
    private _timingUpdateMessageCode: string =
      Anticipation.Operations.DO_UPDATE_TIMINGS;

    /**
     * Constructs an UpdateAnticipationLandTimingsAction instance.
     */
    public constructor() {
      super();
    }

    /**
     * Executes the action.
     * If anticipation result exists, sends update message.
     * Completes the action immediately.
     */
    public execute(): void {
      const anticipationResult = Zen.DataManager.getValue(
        Zen.Slots.GameData.ANTICIPATION_RESULT
      );

      // Only send message if anticipation result exists
      if (Zen.Utilities.exists(anticipationResult)) {
        Zen.Message.postPriority(this._timingUpdateMessageCode);
      }

      // Mark the action as complete
      this.complete();
    }
  }
}
