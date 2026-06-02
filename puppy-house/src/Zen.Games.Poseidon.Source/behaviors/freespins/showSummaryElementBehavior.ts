/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Configuration for ShowSummaryElementBehavior.
   */
  export class ShowSummaryElementBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Controls visibility of summary screen elements with proper refresh state handling.
   * 
   * Behavior:
   * - Shows element only when summary screen is displayed
   * - Hides element during intro screen
   * - Hides element during gameplay
   * - On refresh: shows only if in summary state, hidden otherwise
   */
  export class ShowSummaryElementBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    public constructor(config: ShowSummaryElementBehaviorConfig) {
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

      // Subscribe to summary screen messages to show element
      this.subscribe(
        Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL,
        this.onShowSummary.bind(this)
      );

      // Subscribe to summary refresh messages to show element
      this.subscribe(
        Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH,
        this.onShowSummary.bind(this)
      );
      this.subscribe(
        Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN,
        this.onShowSummary.bind(this)
      );
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",
        this.onShowSummary.bind(this)
      );

      // Subscribe to intro screen fade in to hide element
      this.subscribe(
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        this.onHideElement.bind(this)
      );

      // Subscribe to refresh message to keep element hidden if not in summary
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
        this.onHideElement.bind(this)
      );

      // Subscribe to spin out to keep element hidden during gameplay
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        this.onHideElement.bind(this)
      );

      // Subscribe to summary outro to hide element
      this.subscribe(
        Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO,
        this.onHideElement.bind(this)
      );

      // Subscribe to transition to base to hide element
      this.subscribe(
        Transition.Operations.DO_TRANSITION_TO_BASE,
        this.onHideElement.bind(this)
      );

      // In extremely fast click / key‑spam scenarios, transitions can be skipped.
      // When that happens we still want to guarantee that any summary elements
      // are fully cleared out so they don't "stick" on the base game.
      this.subscribe(
        "SKIP_TRANSITION",
        this.onHideElement.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new ShowSummaryElementBehavior(this._config as ShowSummaryElementBehaviorConfig);
    }

    /**
     * Called when summary screen should be shown.
     * Only shows if we're actually in a summary/completion state.
     */
    private onShowSummary(message?: Zen.IMessage): boolean {
      // Double-check that we're in a summary state before showing
      // This prevents summary elements from showing during intro when assets aren't loaded
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const isInSummaryState = 
        gameState === GameStates.FREE_SPINS_COMPLETE ||
        gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
        gameState === GameStates.MAX_FREE_SPINS_COMPLETE;
      
      if (Zen.Utilities.exists(this.owner)) {
        if (isInSummaryState) {
          // Only show if we're actually in summary state
          this.owner.isVisible = true;
          this.owner.alpha = 1;
        } else {
          // Not in summary state - ensure element is hidden
          // This prevents summary text from showing during intro
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
      }
      return false;
    }

    /**
     * Called when element should be hidden.
     */
    private onHideElement(message?: Zen.IMessage): boolean {
      if (Zen.Utilities.exists(this.owner)) {
        this.owner.isVisible = false;
        this.owner.alpha = 0;
      }
      return false;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      ShowSummaryElementBehaviorConfig,
      ShowSummaryElementBehavior,
      "showSummaryElementBehavior"
    )
  );
}

