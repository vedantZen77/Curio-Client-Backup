/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../enums/assetSetNames.ts" />

module Game {
  /**
   * Configuration for FreeSpinsIntroScreenBehavior.
   */
  export class FreeSpinsIntroScreenBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Manages visibility of the Free Spins Intro Screen Modal.
   * 
   * Behavior:
   * - Shows intro screen only on initial free spins entry (not after refresh if user has started playing)
   * - On refresh, shows intro screen only if the intro screen free spins count > remaining free spins
   * - Hides intro screen when transitioning to free spins summary
   * - Properly handles refresh states to prevent duplicate visibility
   * - Tracks spin activity via game data to persist across refreshes
   */
  export class FreeSpinsIntroScreenBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Data key for tracking if at least one spin has been played in this free spins session.
     */
    private static readonly FS_SPINS_PLAYED_KEY: string = "Game.FreeSpins.Intro.SpinsPlayed";

    /**
     * Data key for storing the free spins count shown in intro screen.
     */
    private static readonly FS_INTRO_COUNT_KEY: string = "Game.FreeSpins.Intro.Count";

    /**
     * LocalStorage key for tracking if free spins intro screen should be shown on refresh.
     */
    private static readonly FS_INTRO_SHOW_ON_REFRESH_KEY: string = "Game.FreeSpins.Intro.ShowOnRefresh";

    /**
     * Flag to track if we're waiting for assets to load before showing intro.
     */
    private _pendingShowIntro: boolean = false;

    public constructor(config: FreeSpinsIntroScreenBehaviorConfig) {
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

      // Subscribe to free spins started messages to show intro screen
      this.subscribe(
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        this.onFreeSpinsStarted.bind(this)
      );

      // Subscribe to refresh messages to hide intro and maintain state
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
        this.onFreeSpinsRefresh.bind(this)
      );

      // Subscribe to free spins started spin out to mark that at least one spin was played
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        this.onFreeSpinsSpinOut.bind(this)
      );

      // Subscribe to summary screen messages to hide intro and show summary
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onShowSummaryModal.bind(this)
      );

      // Subscribe to summary refresh messages to show summary container
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onShowSummaryModal.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onShowSummaryModal.bind(this)
      );

      // Subscribe to transition back to base to reset state
      this.subscribe(
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}",
        this.onTransitionToBase.bind(this)
      );

      // Subscribe to free spins awarded message to track intro screen count
      this.subscribe(
        "${Game.FreeSpin.Operations.DO_SET_SPINS_AWARDED}",
        this.onFreeSpinsAwardedSet.bind(this)
      );

      // Subscribe to asset set loaded message to show intro when assets are ready
      this.subscribe(
        `${Zen.AssetManager.Messages.AssetSetLoaded}:${AssetSetNames.FREE_SPINS}`,
        this.onFreeSpinsAssetsLoaded.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new FreeSpinsIntroScreenBehavior(this._config as FreeSpinsIntroScreenBehaviorConfig);
    }

    /**
     * Called when free spins awarded count is set (from intro screen).
     * Stores this value to compare with remaining spins on refresh.
     */
    private onFreeSpinsAwardedSet(message?: Zen.IMessage): boolean {
      if (message && message.parcel && message.parcel.text) {
        const introCount = parseInt(message.parcel.text, 10);
        if (!isNaN(introCount) && introCount > 0) {
          Zen.DataManager.setValue(FreeSpinsIntroScreenBehavior.FS_INTRO_COUNT_KEY, introCount);
        }
      }
      return false;
    }

    /**
     * Called when Free Spins intro screen should be shown.
     * Only displays if user hasn't started playing yet and assets are loaded.
     */
    private onFreeSpinsStarted(message?: Zen.IMessage): boolean {
      // Check if we're already in a summary state - if so, don't show intro modal
      // This prevents race condition where both intro and summary modals appear simultaneously
      const gameState = Zen.DataManager.getValue<string>(Zen.Slots.GameServiceData.GAME_STATE);
      const isInSummaryState = this.isInSummaryState(gameState);
      if (isInSummaryState) {
        // Already in summary state - hide intro screen and don't show it
        this._pendingShowIntro = false;
        if (Zen.Utilities.exists(this.owner)) {
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
        return false; // Allow message to propagate but don't show intro
      }

      const isRefresh = Zen.DataManager.getValue<boolean>(Zen.Slots.GameData.IS_REFRESH);
      
      // Check localStorage first (persists across refreshes)
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      // Also check in-memory data for current session
      const spinsPlayed = Zen.DataManager.getValue<boolean>(FreeSpinsIntroScreenBehavior.FS_SPINS_PLAYED_KEY);
      const hasSpinsPlayed = spinsPlayed === true;
      
      // Show intro screen if:
      // 1. Not a refresh (initial entry), OR
      // 2. Refresh but localStorage says to show (user hasn't started playing), OR
      // 3. Refresh but in-memory data says user hasn't started playing
      const shouldShow = !isRefresh || showOnRefresh || !hasSpinsPlayed;
      
      if (shouldShow) {
        // Check if FREE_SPINS assets are loaded before showing intro modal
        // This prevents showing intro before assets (animations, backgrounds, etc.) are ready
        const assetsLoaded = Zen.AssetManager.isAssetSetLoaded(AssetSetNames.FREE_SPINS);
      // Make sure we have a cached intro count before attempting to show
      this.ensureIntroCountCached("onFreeSpinsStarted");
        
        if (assetsLoaded) {
          // Assets are loaded - show intro screen immediately
          if (Zen.Utilities.exists(this.owner)) {
            this.owner.isVisible = true;
            this.owner.alpha = 1;
          }
          this.reapplyIntroCounts("assetsAlreadyLoaded");
          // Set localStorage to show intro on refresh (until user starts playing)
          this.setShowOnRefreshInStorage(true);
          this._pendingShowIntro = false;
        } else {
          // Assets not loaded yet - mark as pending and wait for assets to load
          this._pendingShowIntro = true;
          // Ensure container is hidden until assets load
          if (Zen.Utilities.exists(this.owner)) {
            this.owner.isVisible = false;
            this.owner.alpha = 0;
          }
          // Set localStorage to show intro on refresh (until user starts playing)
          this.setShowOnRefreshInStorage(true);
        }
        return false; // Allow message to propagate
      } else {
        // Refresh and user has already started playing - hide intro screen
        this._pendingShowIntro = false;
        if (Zen.Utilities.exists(this.owner)) {
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
        return true; // Block message propagation
      }
    }

    /**
     * Called when FREE_SPINS assets finish loading.
     * Shows intro screen if it was pending.
     */
    private onFreeSpinsAssetsLoaded(message?: Zen.IMessage): boolean {
      if (this._pendingShowIntro) {
        // Check again if we should show (state might have changed)
        const gameState = Zen.DataManager.getValue<string>(Zen.Slots.GameServiceData.GAME_STATE);
        const isInSummaryState = this.isInSummaryState(gameState);
        
        this.ensureIntroCountCached("onFreeSpinsAssetsLoaded");

        if (!isInSummaryState && Zen.Utilities.exists(this.owner)) {
          // Show intro screen now that assets are loaded
          this.owner.isVisible = true;
          this.owner.alpha = 1;
          this.reapplyIntroCounts("afterAssetsLoaded");
        }
        this._pendingShowIntro = false;
      }
      return false;
    }

    /**
     * Called when Free Spins refresh happens.
     * Ensure container is visible if user hasn't started playing, hidden if they have.
     */
    private onFreeSpinsRefresh(message?: Zen.IMessage): boolean {
      // console.log("[FreeSpinsIntroScreenBehavior] onFreeSpinsRefresh called", this.owner?.name);
      // Check localStorage first (persists across refreshes)
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      // console.log("[FreeSpinsIntroScreenBehavior] localStorage showOnRefresh:", showOnRefresh);
      // Also check in-memory data for current session
      const spinsPlayed = Zen.DataManager.getValue<boolean>(FreeSpinsIntroScreenBehavior.FS_SPINS_PLAYED_KEY);
      const hasSpinsPlayed = spinsPlayed === true;
      // console.log("[FreeSpinsIntroScreenBehavior] in-memory spinsPlayed:", spinsPlayed, "hasSpinsPlayed:", hasSpinsPlayed);

      // Check game state - if we're in FREE_SPINS (not FREE_SPINS_STARTED), user has started playing
      const gameState = Zen.DataManager.getValue<string>(Zen.Slots.GameServiceData.GAME_STATE);
      const isInGameplayState = this.isInGameplayState(gameState);
      // console.log("[FreeSpinsIntroScreenBehavior] gameState:", gameState, "isInGameplayState:", isInGameplayState);
      
      // Only show if localStorage says to show AND user hasn't started playing (check both in-memory and game state)
      // This ensures that if user has started playing, we don't show even if localStorage is stale
      const shouldShow = showOnRefresh && !hasSpinsPlayed && !isInGameplayState;
      // console.log("[FreeSpinsIntroScreenBehavior] shouldShow:", shouldShow);

      if (shouldShow) {
        this.ensureIntroCountCached("onFreeSpinsRefresh");
        this.reapplyIntroCounts("refresh");
      }

      if (Zen.Utilities.exists(this.owner)) {
        if (shouldShow) {
          // User hasn't started playing - ensure container is visible for intro
          // console.log("[FreeSpinsIntroScreenBehavior] Setting visible=true, alpha=1 for", this.owner.name);
          this.owner.isVisible = true;
          this.owner.alpha = 1;
          // console.log("[FreeSpinsIntroScreenBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
          // Update localStorage to persist this state
          this.setShowOnRefreshInStorage(true);
        } else {
          // User has started playing - hide the container
          // console.log("[FreeSpinsIntroScreenBehavior] Setting visible=false, alpha=0 for", this.owner.name);
          this.owner.isVisible = false;
          this.owner.alpha = 0;
          // console.log("[FreeSpinsIntroScreenBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
          // Update localStorage to reflect that user has started playing
          this.setShowOnRefreshInStorage(false);
        }
      }
      return false;
    }

    /**
     * Called when a free spins spin completes (at least one spin has been played).
     */
    private onFreeSpinsSpinOut(message?: Zen.IMessage): boolean {
      // console.log("[FreeSpinsIntroScreenBehavior] onFreeSpinsSpinOut called - marking spins as played");
      // Mark that at least one spin has been played - persist this across refreshes
      Zen.DataManager.setValue(FreeSpinsIntroScreenBehavior.FS_SPINS_PLAYED_KEY, true);
      // Update localStorage to indicate user has started playing (don't show intro on refresh)
      this.setShowOnRefreshInStorage(false);
      // console.log("[FreeSpinsIntroScreenBehavior] Set localStorage showOnRefresh to false");

      // Don't hide the parent container - let child elements control their own visibility
      // through their individual behaviors responding to this message
      return false;
    }

    /**
     * Called when showing free spins summary modal.
     * Show the container so summary elements can be displayed.
     */
    private onShowSummaryModal(message?: Zen.IMessage): boolean {
      if (Zen.Utilities.exists(this.owner)) {
        this.owner.isVisible = true;
        this.owner.alpha = 1;
      }
      return false;
    }

    /**
     * Called when transitioning back to base game.
     * Reset the state for next free spins feature.
     */
    private onTransitionToBase(message?: Zen.IMessage): boolean {
      // Reset the spins played flag and intro count for next free spins session
      Zen.DataManager.setValue(FreeSpinsIntroScreenBehavior.FS_SPINS_PLAYED_KEY, false);
      Zen.DataManager.setValue(FreeSpinsIntroScreenBehavior.FS_INTRO_COUNT_KEY, undefined);
      // Clear localStorage so next free spins session starts fresh
      this.clearShowOnRefreshFromStorage();
      return false;
    }

    /**
     * Re-applies the intro awarded counts so UI created after asset load uses the right number.
     * This prevents stale/default values when messages fire before UI is ready (slow networks).
     */
    private reapplyIntroCounts(source: string): void {
      const introCount = this.getCachedOrResolvedIntroCount();
      if (introCount === undefined || introCount === null) {
        return;
      }

      const parsed = parseInt(String(introCount), 10);
      if (isNaN(parsed) || parsed <= 0) {
        return;
      }
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_SPINS_AWARDED, { text: String(parsed) });
      Zen.Message.postPriority(FreeSpin.Operations.DO_SET_SPINS_SUMMARY_TEXT, { text: `${parsed}` });
    }

    /**
     * Ensures we have the intro count cached; if missing, try to resolve from current game data and store.
     */
    private ensureIntroCountCached(source: string): void {
      const cached = Zen.DataManager.getValue<number>(FreeSpinsIntroScreenBehavior.FS_INTRO_COUNT_KEY);
      if (cached !== undefined && cached !== null) {
        return;
      }
      const resolved = this.getCachedOrResolvedIntroCount();
      if (resolved !== undefined && resolved !== null && !isNaN(resolved)) {
        Zen.DataManager.setValue(FreeSpinsIntroScreenBehavior.FS_INTRO_COUNT_KEY, resolved);
      }
    }

    /**
     * Returns cached intro count or resolves from live game data (free spins awarded metrics).
     */
    private getCachedOrResolvedIntroCount(): number | undefined {
      const cached = Zen.DataManager.getValue<number>(FreeSpinsIntroScreenBehavior.FS_INTRO_COUNT_KEY);
      if (cached !== undefined && cached !== null && !isNaN(cached)) {
        return cached;
      }

      const awarded = Zen.DataManager.getValue<number>(Zen.Slots.SlotData.FREE_SPINS_AWARDED, "FreeSpins");
      if (awarded !== undefined && awarded !== null && !isNaN(awarded)) {
        return Number(awarded);
      }

      // Fallback: try spin result if available
      const spinResult: any = Zen.DataManager.getValue(Zen.Slots.SlotData.SPIN_RESULT);
      if (spinResult && !isNaN(Number(spinResult.freeSpinsAwarded))) {
        return Number(spinResult.freeSpinsAwarded);
      }
      return undefined;
    }

    /**
     * Sets the show on refresh flag in localStorage.
     * @param show true to show intro on refresh, false to hide
     */
    private setShowOnRefreshInStorage(show: boolean): void {
      try {
        Zen.LocalStorageManager.addItem(
          FreeSpinsIntroScreenBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY,
          show ? "true" : "false"
        );
      } catch (e) {
        // Silently fail if localStorage is not available
      }
    }

    /**
     * Clears the show on refresh flag from localStorage.
     */
    private clearShowOnRefreshFromStorage(): void {
      try {
        Zen.LocalStorageManager.removeItem(FreeSpinsIntroScreenBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY);
      } catch (e) {
        // Silently fail if localStorage is not available
      }
    }

    /**
     * Gets the show on refresh flag from localStorage.
     * Returns true if intro should be shown on refresh, false otherwise.
     */
    private getShowOnRefreshFromStorage(): boolean {
      try {
        const value = Zen.LocalStorageManager.getItem(FreeSpinsIntroScreenBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY);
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

    /**
     * Checks if the current game state indicates that free spins are in summary/completion state.
     * Returns true if in FREE_SPINS_COMPLETE, SUPER_FREE_SPINS_COMPLETE, or MAX_FREE_SPINS_COMPLETE.
     */
    private isInSummaryState(gameState: string): boolean {
      return (
        gameState === GameStates.FREE_SPINS_COMPLETE ||
        gameState === GameStates.SUPER_FREE_SPINS_COMPLETE ||
        gameState === GameStates.MAX_FREE_SPINS_COMPLETE
      );
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      FreeSpinsIntroScreenBehaviorConfig,
      FreeSpinsIntroScreenBehavior,
      "freeSpinsIntroScreenBehavior"
    )
  );
}
