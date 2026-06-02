/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Configuration for FreeSpinsTextRefreshStateBehavior.
   */
  export class FreeSpinsTextRefreshStateBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Manages text component visibility during refresh states.
   * 
   * Behavior:
   * - Ensures intro text components are visible only during intro screen
   * - Ensures summary text components are visible only during summary screen
   * - Prevents overlap and visibility conflicts during refresh transitions
   * - Properly isolates intro and summary text visibility
   * - Handles refresh messages to keep container visible during intro refresh
   * 
   * Note: Individual text components now have their own behaviors (showOnlyDuringIntro/showOnlyDuringSummary)
   * This behavior is kept for backward compatibility but mainly handles container-level visibility.
   */
  export class FreeSpinsTextRefreshStateBehavior extends Zen.BaseBehavior {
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

    public constructor(config: FreeSpinsTextRefreshStateBehaviorConfig) {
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

      // Ensure container starts hidden on base game - behaviors will show it when needed
      if (Zen.Utilities.exists(this.owner)) {
        const gameState = Zen.DataManager.getValue<string>(
          Zen.Slots.GameServiceData.GAME_STATE
        );
        const isInFreeSpinsStarted = 
          gameState === GameStates.FREE_SPINS_STARTED ||
          gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
          gameState === GameStates.MAX_FREE_SPINS_STARTED;
        
        // Only show if already in free spins started state, otherwise hide
        if (!isInFreeSpinsStarted) {
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
      }

      // Subscribe to initial fade in to ensure clean state
      this.subscribe(
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        this.onInitialFadeIn.bind(this)
      );

      // Subscribe to refresh message to handle refresh state
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
        this.onRefresh.bind(this)
      );

      // Subscribe to spin out to hide container when gameplay starts
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        this.onSpinOut.bind(this)
      );

      // Subscribe to summary screen to ensure proper visibility
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onShowSummaryModal.bind(this)
      );

      // Subscribe to summary refresh messages to show container for summary
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onShowSummaryModal.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onShowSummaryModal.bind(this)
      );
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",
        this.onShowSummaryModal.bind(this)
      );

      // Subscribe to transition to base to reset all text visibility
      this.subscribe(
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}",
        this.onTransitionToBase.bind(this)
      );

      // When feature transitions are skipped (for example, because the player
      // is hammering click/space), make sure any free‑spins intro/summary text
      // containers are also forced off so they can't remain stuck on base game.
      this.subscribe(
        "SKIP_TRANSITION",
        this.onTransitionToBase.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new FreeSpinsTextRefreshStateBehavior(
        this._config as FreeSpinsTextRefreshStateBehaviorConfig
      );
    }

    /**
     * Called during initial fade in of free spins elements.
     * Ensure texts container is visible for intro screen.
     */
    private onInitialFadeIn(message?: Zen.IMessage): boolean {
      // Only show if we're actually in free spins started state
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const isInFreeSpinsStarted = 
        gameState === GameStates.FREE_SPINS_STARTED ||
        gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
        gameState === GameStates.MAX_FREE_SPINS_STARTED;
      
      if (Zen.Utilities.exists(this.owner)) {
        if (isInFreeSpinsStarted) {
          // Only show during free spins intro
          this.owner.isVisible = true;
          this.owner.alpha = 1;
        } else {
          // Hide on base game
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
      }
      return false;
    }

    /**
     * Called on refresh into free spins.
     * Keep container visible if user hasn't started playing (intro state).
     * Hide container if user has started playing (gameplay state).
     */
    private onRefresh(message?: Zen.IMessage): boolean {
      // console.log("[FreeSpinsTextRefreshStateBehavior] onRefresh called", this.owner?.name);
      // Check localStorage first (persists across refreshes)
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      // console.log("[FreeSpinsTextRefreshStateBehavior] localStorage showOnRefresh:", showOnRefresh);
      // Also check in-memory data for current session
      const spinsPlayed = Zen.DataManager.getValue<boolean>(
        FreeSpinsTextRefreshStateBehavior.FS_SPINS_PLAYED_KEY
      );
      const hasSpinsPlayed = spinsPlayed === true;
      // console.log("[FreeSpinsTextRefreshStateBehavior] in-memory spinsPlayed:", spinsPlayed, "hasSpinsPlayed:", hasSpinsPlayed);
      
      // Check game state - if we're in FREE_SPINS (not FREE_SPINS_STARTED), user has started playing
      const gameState = Zen.DataManager.getValue<string>(Zen.Slots.GameServiceData.GAME_STATE);
      
      // First check if we're actually in a free spins state - if not, hide container
      const isInFreeSpinsState = 
        gameState === GameStates.FREE_SPINS_STARTED ||
        gameState === GameStates.SUPER_FREE_SPINS_STARTED ||
        gameState === GameStates.MAX_FREE_SPINS_STARTED ||
        gameState === GameStates.FREE_SPINS ||
        gameState === GameStates.SUPER_FREE_SPINS ||
        gameState === GameStates.MAX_FREE_SPINS ||
        gameState === GameStates.FREE_SPINS_COMPLETE ||
        gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
        gameState === GameStates.MAX_FREE_SPINS_COMPLETE;
      
      if (!isInFreeSpinsState) {
        if (Zen.Utilities.exists(this.owner)) {
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
        return false;
      }
      
      const isInGameplayState = this.isInGameplayState(gameState);
      // console.log("[FreeSpinsTextRefreshStateBehavior] gameState:", gameState, "isInGameplayState:", isInGameplayState);
      
      // Only show if localStorage says to show AND user hasn't started playing (check both in-memory and game state)
      // This ensures that if user has started playing, we don't show even if localStorage is stale
      const shouldShow = showOnRefresh && !hasSpinsPlayed && !isInGameplayState;
      // console.log("[FreeSpinsTextRefreshStateBehavior] shouldShow:", shouldShow);
      
      if (Zen.Utilities.exists(this.owner)) {
        if (shouldShow) {
          // User hasn't started playing - keep container visible for intro elements
          // console.log("[FreeSpinsTextRefreshStateBehavior] Setting visible=true, alpha=1 for", this.owner.name);
          this.owner.isVisible = true;
          this.owner.alpha = 1;
          // console.log("[FreeSpinsTextRefreshStateBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
        } else {
          // User has started playing - hide container during gameplay
          // console.log("[FreeSpinsTextRefreshStateBehavior] Setting visible=false, alpha=0 for", this.owner.name);
          this.owner.isVisible = false;
          this.owner.alpha = 0;
          // console.log("[FreeSpinsTextRefreshStateBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
        }
      }
      return false;
    }

    /**
     * Called when first spin starts - hide container during gameplay.
     */
    private onSpinOut(message?: Zen.IMessage): boolean {
      // console.log("[FreeSpinsTextRefreshStateBehavior] onSpinOut called", this.owner?.name);
      if (Zen.Utilities.exists(this.owner)) {
        // console.log("[FreeSpinsTextRefreshStateBehavior] Setting visible=false, alpha=0 for", this.owner.name);
        this.owner.isVisible = false;
        this.owner.alpha = 0;
        // console.log("[FreeSpinsTextRefreshStateBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
      }
      return false;
    }

    /**
     * Called when showing the summary modal.
     * Ensure container is visible for summary texts.
     */
    private onShowSummaryModal(message?: Zen.IMessage): boolean {
      // Only show if we're actually in free spins summary state
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const isInFreeSpinsSummary = 
        gameState === GameStates.FREE_SPINS_COMPLETE ||
        gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
        gameState === GameStates.MAX_FREE_SPINS_COMPLETE;
      
      if (Zen.Utilities.exists(this.owner)) {
        if (isInFreeSpinsSummary) {
          // Only show during free spins summary
          this.owner.isVisible = true;
          this.owner.alpha = 1;
        } else {
          // Hide on base game
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
      }
      return false;
    }

    /**
     * Called on transition to base game.
     * Hide all text components.
     */
    private onTransitionToBase(message?: Zen.IMessage): boolean {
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
        const value = Zen.LocalStorageManager.getItem(FreeSpinsTextRefreshStateBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY);
        if (value === null || value === undefined) {
          return false; // Default to false if not set
        }
        return value === "true";
      } catch (e) {
        return false; // Default to false on error
      }
    }

    /**
     * Checks if the current game state indicates that free spins gameplay has started.
     * Returns true if in FREE_SPINS, SUPER_FREE_SPINS, or MAX_FREE_SPINS (not the "STARTED" states).
     */
    private isInGameplayState(gameState: string): boolean {
      return (
        gameState === GameStates.FREE_SPINS ||
        gameState === GameStates.SUPER_FREE_SPINS ||
        gameState === GameStates.MAX_FREE_SPINS
      );
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      FreeSpinsTextRefreshStateBehaviorConfig,
      FreeSpinsTextRefreshStateBehavior,
      "freeSpinsTextRefreshStateBehavior"
    )
  );
}
