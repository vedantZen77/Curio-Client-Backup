/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Handles the display of the tutorial panel.
   */
  export class TutorialTask extends Zen.BaseTask<TutorialTaskConfig> {
    /**
     * Initializes a new instance of the TutorialTask.
     * @param config Configuration data specific to this task.
     */
    public constructor(config: TutorialTaskConfig) {
      super(config.name, config);
    }

    /**
     * Clean up resources used by this task.
     */
    public destroy(): void {
      super.destroy();
    }

    /**
     * Begins execution of the tutorial task.
     * @param onComplete Callback function to be called once the task is complete.
     */
    public start(onComplete: Zen.BaseTaskCompleteCallback): void {
      // Ensure any previously queued actions are cleared.
      this.clear();

      // Get the current game state and whether the tutorial is enabled from system settings.
      const gameState: string = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      let hasTutorial: boolean = Zen.DataManager.getValue<boolean>(
        Zen.Slots.SystemSettingData.TUTORIAL
      );

      // Disable tutorial if current game state is not in the allowed list.
      if (!Zen.ArrayUtilities.contains(this._config.allowedStates, gameState)) {
        hasTutorial = false;
      }

      // Conditionally show or hide the tutorial panel based on configuration and current state.
      if (hasTutorial) {
        // Show tutorial panel (blocking task flow temporarily)
        this.add(
          new Zen.MessagePostAction("SHOW_TUTORIAL_PANEL", undefined, true)
        );
        this.add(new Zen.HandleDelayAndMessageAction("TUTORIAL_PANEL_FADE", 5)); // 5 sec delay
      } else {
        // Skip tutorial; hide panel if necessary
        this.add(
          new Zen.MessagePostAction("HIDE_TUTORIAL_PANEL", undefined, true)
        );
      }

      // Signal that the task is complete
      this.add(new Zen.TaskCompleteAction(onComplete, this));

      // Execute the task queue
      this.execute();
    }
  }
}
