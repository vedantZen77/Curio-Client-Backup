module Game {
  /**
   * The FinishBonusTask is executed when the pick bonus messages its completion.
   */
  export class FinishBonusTask extends Zen.BaseTask<FinishBonusTaskConfig> {
    protected _roundContext: FinishBonusContext;

    public constructor(config: FinishBonusTaskConfig) {
      super(config.name, config);
    }

    /**
     * Starts the bonus completion task.
     */
    public start(onComplete: Zen.BaseTaskCompleteCallback): void {
      this.clear();

      // Create context for finishing bonus
      this._roundContext = new FinishBonusContext(this._config);

      // Add state-specific finish bonus actions
      this.add(
        new ActionBuilders.FINISH_BONUS[this._roundContext.gameState](
          this._roundContext
        )
      );

      // Mark task as complete
      this.add(new Zen.TaskCompleteAction(onComplete, this));

      this.execute();
    }
  }
}
