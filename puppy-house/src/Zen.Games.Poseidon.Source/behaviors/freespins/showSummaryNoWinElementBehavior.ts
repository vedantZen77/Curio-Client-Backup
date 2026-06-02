module Game {
  /**
   * Configuration for ShowSummaryNoWinElementBehavior.
   */
  export class ShowSummaryNoWinElementBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Controls visibility of summary screen elements when win is 0.
   * 
   * Behavior:
   * - Shows element only when summary screen is displayed AND win amount is 0
   * - Hides element when win amount > 0
   * - Hides element during intro screen
   * - Hides element during gameplay
   */
  export class ShowSummaryNoWinElementBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    public constructor(config: ShowSummaryNoWinElementBehaviorConfig) {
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

      // Subscribe to summary screen messages with no win to show element
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN}",
        this.onShowSummary.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onShowSummary.bind(this)
      );
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",
        this.onShowSummary.bind(this)
      );

      // Subscribe to summary screen messages with win to hide element
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onHideElement.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onHideElement.bind(this)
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
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO}",
        this.onHideElement.bind(this)
      );

      // Subscribe to transition to base to hide element
      this.subscribe(
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}",
        this.onHideElement.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new ShowSummaryNoWinElementBehavior(this._config as ShowSummaryNoWinElementBehaviorConfig);
    }

    /**
     * Called when summary screen with no win should be shown.
     */
    private onShowSummary(message?: Zen.IMessage): boolean {
      if (Zen.Utilities.exists(this.owner)) {
        this.owner.isVisible = true;
        this.owner.alpha = 1;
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
      ShowSummaryNoWinElementBehaviorConfig,
      ShowSummaryNoWinElementBehavior,
      "showSummaryNoWinElementBehavior"
    )
  );
}

