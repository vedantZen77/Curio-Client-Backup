module Game {
  /**
   * Configuration for UltimateMaxwaysCompletionBehavior.
   */
  export class UltimateMaxwaysCompletionBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Waits for both Ultimate Maxways animations (anim and text) to complete before hiding the container.
   * Since both animations post the same completion message, we need to count them.
   */
  export class UltimateMaxwaysCompletionBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Number of animations that need to complete (anim + text = 2)
     */
    private static readonly REQUIRED_COMPLETIONS: number = 2;

    /**
     * Counter for how many animations have completed
     */
    private _completionCount: number = 0;

    /**
     * Flag to track if we've already posted the hide message
     */
    private _hasPostedHide: boolean = false;

    /**
     * Timer handle for timeout fallback
     */
    private _timeoutTimer: string = null;

    /**
     * Maximum time to wait for animations to complete (in seconds)
     */
    private static readonly MAX_WAIT_TIME: number = 2.5;

    public constructor(config: UltimateMaxwaysCompletionBehaviorConfig) {
      super(config);
    }

    public initialize(
      owner: Zen.IGameEntity,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      // Ensure we're attached to a game object
      if (!(owner instanceof Zen.GameObject)) {
        throw new Zen.InvalidAttachmentError(this, "GameObject");
      }

      // Subscribe to animation completion message
      this.subscribe(
        "Game.Maxways.Operations.DO_ULTIMATE_MAXWAYS_ANIMATION_COMPLETE",
        this.onAnimationComplete.bind(this)
      );

      // Reset counter when animation starts
      this.subscribe(
        "Game.Maxways.Operations.DO_PLAY_ULTIMATE_MAXWAYS_ANIMATION",
        this.onAnimationStart.bind(this)
      );
    }

    public destroy(): void {
      // Clear timeout if it exists
      if (this._timeoutTimer !== null) {
        Zen.TimerManager.stopTimer(this._timeoutTimer);
        this._timeoutTimer = null;
      }
      super.destroy();
    }

    /**
     * Called when animation starts - resets the completion counter
     */
    private onAnimationStart(message?: Zen.IMessage): boolean {
      this._completionCount = 0;
      this._hasPostedHide = false;

      // Clear any existing timeout
      if (this._timeoutTimer !== null) {
        Zen.TimerManager.stopTimer(this._timeoutTimer);
        this._timeoutTimer = null;
      }

      // Set a timeout fallback in case animations don't complete
      this._timeoutTimer = Zen.TimerManager.startUniqueTimer(
        "UltimateMaxwaysCompletionTimeout",
        UltimateMaxwaysCompletionBehavior.MAX_WAIT_TIME,
        this.onTimeout.bind(this)
      );

      // console.log(
      //   "[UltimateMaxwaysCompletion] Animation started, resetting completion counter"
      // );
      return false;
    }

    /**
     * Called when an animation completes
     */
    private onAnimationComplete(message?: Zen.IMessage): boolean {
      this._completionCount++;
      // console.log(
      //   `[UltimateMaxwaysCompletion] Animation completed (${this._completionCount}/${UltimateMaxwaysCompletionBehavior.REQUIRED_COMPLETIONS})`
      // );

      // Check if both animations have completed
      if (
        this._completionCount >=
          UltimateMaxwaysCompletionBehavior.REQUIRED_COMPLETIONS &&
        !this._hasPostedHide
      ) {
        this.hideAnimation();
      }

      return false;
    }

    /**
     * Called if timeout is reached before both animations complete
     */
    private onTimeout(): void {
      if (!this._hasPostedHide) {
        // console.warn(
        //   `[UltimateMaxwaysCompletion] Timeout reached (${this._completionCount}/${UltimateMaxwaysCompletionBehavior.REQUIRED_COMPLETIONS} completions), hiding anyway`
        // );
        this.hideAnimation();
      }
      this._timeoutTimer = null;
    }

    /**
     * Posts the hide message and cleans up
     */
    private hideAnimation(): void {
      if (this._hasPostedHide) {
        return; // Already posted
      }

      // console.log(
      //   "[UltimateMaxwaysCompletion] Both animations completed, posting hide message"
      // );
      this._hasPostedHide = true;

      // Clear timeout
      if (this._timeoutTimer !== null) {
        Zen.TimerManager.stopTimer(this._timeoutTimer);
        this._timeoutTimer = null;
      }

      // Clear the Ultimate Maxways playing flag
      Zen.DataManager.setValue("Game.Maxways.UltimateMaxwaysPlaying", false);

      // Post hide message immediately (no delay)
      Zen.Message.postPriority(
        "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION"
      );
    }

    public clone(): Zen.IBehavior {
      return new UltimateMaxwaysCompletionBehavior(
        this._config as UltimateMaxwaysCompletionBehaviorConfig
      );
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      UltimateMaxwaysCompletionBehaviorConfig,
      UltimateMaxwaysCompletionBehavior,
      "ultimateMaxwaysCompletionBehavior"
    )
  );
}
