module Game {
  /**
   * Configuration for ShowIntroAndSummaryElementBehavior.
   */
  export class ShowIntroAndSummaryElementBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Controls visibility of elements that appear on both intro and summary screens.
   * 
   * Behavior:
   * - Shows element on intro screen (first entry or refresh before playing)
   * - Shows element on summary screen
   * - Hides element during gameplay
   * - On refresh: shows only if user hasn't started playing, or if in summary state
   */
  export class ShowIntroAndSummaryElementBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Data key for tracking if at least one spin has been played.
     */
    private static readonly FS_SPINS_PLAYED_KEY: string = "Game.FreeSpins.Intro.SpinsPlayed";

    /**
     * LocalStorage key for tracking if free spins intro screen should be shown on refresh.
     */
    private static readonly FS_INTRO_SHOW_ON_REFRESH_KEY: string = "Game.FreeSpins.Intro.ShowOnRefresh";

    public constructor(config: ShowIntroAndSummaryElementBehaviorConfig) {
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

      // Subscribe to intro screen fade in to show element
      this.subscribe(
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        this.onShowElement.bind(this)
      );

      // Subscribe to refresh message to handle refresh state
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
        this.onRefresh.bind(this)
      );

      // Subscribe to spin out to hide element during gameplay
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        this.onHideElement.bind(this)
      );

      // Subscribe to summary screen messages to show element
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onShowElement.bind(this)
      );

      // Subscribe to summary refresh messages to show element
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onShowElement.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onShowElement.bind(this)
      );
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",
        this.onShowElement.bind(this)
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

      // If a transition is skipped due to rapid user input (click / space spam),
      // ensure this element is also cleaned up so no intro/summary graphics
      // remain visible on the base game.
      this.subscribe(
        "SKIP_TRANSITION",
        this.onHideElement.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new ShowIntroAndSummaryElementBehavior(
        this._config as ShowIntroAndSummaryElementBehaviorConfig
      );
    }

    /**
     * Called when element should be shown.
     */
    private onShowElement(message?: Zen.IMessage): boolean {
      if (Zen.Utilities.exists(this.owner)) {
        this.owner.isVisible = true;
        this.owner.alpha = 1;
      }
      return false;
    }

    /**
     * Called on refresh into free spins.
     * Show element only if user hasn't started playing yet (in which case this is intro refresh).
     */
    private onRefresh(message?: Zen.IMessage): boolean {
      // Check localStorage first (persists across refreshes)
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      // Also check in-memory data for current session
      const spinsPlayed = Zen.DataManager.getValue<boolean>(
        ShowIntroAndSummaryElementBehavior.FS_SPINS_PLAYED_KEY
      );
      const hasSpinsPlayed = spinsPlayed === true;
      
      // Show if localStorage says to show OR in-memory says user hasn't started playing
      const shouldShow = showOnRefresh || !hasSpinsPlayed;
      
      if (Zen.Utilities.exists(this.owner)) {
        if (shouldShow) {
          // User hasn't started playing - show element for intro
          this.owner.isVisible = true;
          this.owner.alpha = 1;
        } else {
          // User has started playing - hide element during gameplay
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

    /**
     * Gets the show on refresh flag from localStorage.
     * Returns true if intro should be shown on refresh, false otherwise.
     */
    private getShowOnRefreshFromStorage(): boolean {
      try {
        const value = Zen.LocalStorageManager.getItem(ShowIntroAndSummaryElementBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY);
        if (value === null || value === undefined) {
          return false; // Default to false if not set
        }
        return value === "true";
      } catch (e) {
        return false; // Default to false on error
      }
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      ShowIntroAndSummaryElementBehaviorConfig,
      ShowIntroAndSummaryElementBehavior,
      "showIntroAndSummaryElementBehavior"
    )
  );
}

