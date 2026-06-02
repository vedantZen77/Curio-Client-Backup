/// <reference path="../../enums/gameStates.ts" />
/// <reference path="../../enums/assetSetNames.ts" />

module Game {
  /**
   * Configuration for ShowIntroElementBehavior.
   */
  export class ShowIntroElementBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Controls visibility of intro screen elements with proper refresh state handling.
   *
   * Behavior:
   * - Shows element when intro screen is displayed (first entry or refresh before playing)
   * - Hides element when user starts playing (first spin)
   * - Hides element during summary screen
   * - On refresh: shows only if user hasn't started playing yet
   */
  export class ShowIntroElementBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Data key for tracking if at least one spin has been played.
     */
    private static readonly FS_SPINS_PLAYED_KEY: string =
      "Game.FreeSpins.Intro.SpinsPlayed";

    /**
     * LocalStorage key for tracking if free spins intro screen should be shown on refresh.
     */
    private static readonly FS_INTRO_SHOW_ON_REFRESH_KEY: string =
      "Game.FreeSpins.Intro.ShowOnRefresh";

    /**
     * Flag to track if we're waiting for assets to load before showing intro element.
     */
    private _pendingShowIntro: boolean = false;

    public constructor(config: ShowIntroElementBehaviorConfig) {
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

      // Monitor visibility changes to debug what's hiding the element
      if (Zen.Utilities.exists(this.owner)) {
        const originalVisibleSetter = Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(this.owner),
          "isVisible"
        )?.set;
        if (originalVisibleSetter) {
          Object.defineProperty(this.owner, "isVisible", {
            set: function (value: boolean) {
              // console.log(
              //   `[ShowIntroElementBehavior] ${this.name} isVisible CHANGED to:`,
              //   value,
              //   "Stack:",
              //   new Error().stack
              // );
              originalVisibleSetter.call(this, value);
            },
            get: function () {
              return Object.getOwnPropertyDescriptor(
                Object.getPrototypeOf(this),
                "isVisible"
              )?.get?.call(this);
            },
            configurable: true,
          });
        }

        const originalAlphaSetter = Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(this.owner),
          "alpha"
        )?.set;
        if (originalAlphaSetter) {
          Object.defineProperty(this.owner, "alpha", {
            set: function (value: number) {
              // console.log(
              //   `[ShowIntroElementBehavior] ${this.name} alpha CHANGED to:`,
              //   value,
              //   "Stack:",
              //   new Error().stack
              // );
              originalAlphaSetter.call(this, value);
            },
            get: function () {
              return Object.getOwnPropertyDescriptor(
                Object.getPrototypeOf(this),
                "alpha"
              )?.get?.call(this);
            },
            configurable: true,
          });
        }
      }

      // Subscribe to intro screen fade in
      this.subscribe(
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        this.onShowIntro.bind(this)
      );

      // Subscribe to refresh message to handle refresh state
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_REFRESH",
        this.onRefresh.bind(this)
      );

      // Subscribe to spin out to hide element when playing starts
      this.subscribe(
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        this.onSpinOut.bind(this)
      );

      // Subscribe to summary screen to hide element
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onShowSummary.bind(this)
      );

      // Subscribe to summary refresh messages to keep element hidden
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onShowSummary.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onShowSummary.bind(this)
      );

      // Subscribe to transition to base to hide element
      this.subscribe(
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}",
        this.onHideElement.bind(this)
      );

      // Subscribe to asset set loaded message to show intro element when assets are ready
      this.subscribe(
        `${Zen.AssetManager.Messages.AssetSetLoaded}:${AssetSetNames.FREE_SPINS}`,
        this.onFreeSpinsAssetsLoaded.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new ShowIntroElementBehavior(
        this._config as ShowIntroElementBehaviorConfig
      );
    }

    /**
     * Called when intro screen should be shown.
     * Always show on initial display.
     */
    private onShowIntro(message?: Zen.IMessage): boolean {
      // console.log("[ShowIntroElementBehavior] onShowIntro called", this.owner?.name);
      const isRefresh = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_REFRESH
      );
      // console.log("[ShowIntroElementBehavior] isRefresh:", isRefresh);

      // Check if we're already in a summary state - if so, don't show intro modal
      // This prevents race condition where both intro and summary modals appear simultaneously
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const isInSummaryState = this.isInSummaryState(gameState);
      if (isInSummaryState) {
        // Already in summary state - hide intro modal and don't show it
        this._pendingShowIntro = false;
        if (Zen.Utilities.exists(this.owner)) {
          this.owner.isVisible = false;
          this.owner.alpha = 0;
        }
        return false;
      }

      // Check localStorage and game state to determine if we should show
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      const spinsPlayed = Zen.DataManager.getValue<boolean>(
        ShowIntroElementBehavior.FS_SPINS_PLAYED_KEY
      );
      const hasSpinsPlayed = spinsPlayed === true;
      const isInGameplayState = this.isInGameplayState(gameState);

      // Only show if not a refresh, or if refresh and conditions are met
      const shouldShow =
        !isRefresh || (showOnRefresh && !hasSpinsPlayed && !isInGameplayState);
      // console.log("
      // [ShowIntroElementBehavior] shouldShow:", shouldShow, "showOnRefresh:", showOnRefresh, "hasSpinsPlayed:", hasSpinsPlayed, "isInGameplayState:", isInGameplayState);

      if (Zen.Utilities.exists(this.owner)) {
        if (shouldShow) {
          // Check if FREE_SPINS assets are loaded before showing intro element
          // This prevents showing text elements before assets (animations, backgrounds, etc.) are ready
          const assetsLoaded = Zen.AssetManager.isAssetSetLoaded(AssetSetNames.FREE_SPINS);
          
          if (assetsLoaded) {
            // Assets are loaded - show intro element immediately
            // console.log("
            // [ShowIntroElementBehavior] Setting visible=true, alpha=1 for", this.owner.name);
            this.owner.isVisible = true;
            this.owner.alpha = 1;
            // console.log("
            // [ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
            this._pendingShowIntro = false;
          } else {
            // Assets not loaded yet - mark as pending and wait for assets to load
            this._pendingShowIntro = true;
            // Ensure element is hidden until assets load
            this.owner.isVisible = false;
            this.owner.alpha = 0;
            // console.log("[ShowIntroElementBehavior] Assets not loaded - waiting for FREE_SPINS assets", this.owner.name);
          }
        } else {
          // console.log("[ShowIntroElementBehavior] NOT showing (shouldShow=false) for", this.owner.name);
          this._pendingShowIntro = false;
        }
      }
      return false;
    }

    /**
     * Called when FREE_SPINS assets finish loading.
     * Shows intro element if it was pending.
     */
    private onFreeSpinsAssetsLoaded(message?: Zen.IMessage): boolean {
      if (this._pendingShowIntro) {
        // Check again if we should show (state might have changed)
        const gameState = Zen.DataManager.getValue<string>(
          Zen.Slots.GameServiceData.GAME_STATE
        );
        const isInSummaryState = this.isInSummaryState(gameState);
        const isRefresh = Zen.DataManager.getValue<boolean>(
          Zen.Slots.GameData.IS_REFRESH
        );
        const showOnRefresh = this.getShowOnRefreshFromStorage();
        const spinsPlayed = Zen.DataManager.getValue<boolean>(
          ShowIntroElementBehavior.FS_SPINS_PLAYED_KEY
        );
        const hasSpinsPlayed = spinsPlayed === true;
        const isInGameplayState = this.isInGameplayState(gameState);
        const shouldShow =
          !isRefresh || (showOnRefresh && !hasSpinsPlayed && !isInGameplayState);
        
        if (!isInSummaryState && shouldShow && Zen.Utilities.exists(this.owner)) {
          // Show intro element now that assets are loaded
          // console.log("[ShowIntroElementBehavior] Assets loaded - showing intro element", this.owner.name);
          this.owner.isVisible = true;
          this.owner.alpha = 1;
        }
        this._pendingShowIntro = false;
      }
      return false;
    }

    /**
     * Called on refresh into free spins.
     * Show element only if user hasn't started playing yet.
     */
    private onRefresh(message?: Zen.IMessage): boolean {
      // console.log("[ShowIntroElementBehavior] onRefresh called", this.owner?.name);
      // Check localStorage first (persists across refreshes)
      const showOnRefresh = this.getShowOnRefreshFromStorage();
      // console.log("[ShowIntroElementBehavior] localStorage showOnRefresh:", showOnRefresh);
      // Also check in-memory data for current session
      const spinsPlayed = Zen.DataManager.getValue<boolean>(
        ShowIntroElementBehavior.FS_SPINS_PLAYED_KEY
      );
      const hasSpinsPlayed = spinsPlayed === true;
      // console.log("[ShowIntroElementBehavior] in-memory spinsPlayed:", spinsPlayed, "hasSpinsPlayed:", hasSpinsPlayed);

      // Check game state - if we're in FREE_SPINS (not FREE_SPINS_STARTED), user has started playing
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const isInGameplayState = this.isInGameplayState(gameState);
      // console.log("[ShowIntroElementBehavior] gameState:", gameState, "isInGameplayState:", isInGameplayState);

      // Only show if localStorage says to show AND user hasn't started playing (check both in-memory and game state)
      // This ensures that if user has started playing, we don't show even if localStorage is stale
      const shouldShow = showOnRefresh && !hasSpinsPlayed && !isInGameplayState;
      // console.log("[ShowIntroElementBehavior] shouldShow:", shouldShow);

      if (Zen.Utilities.exists(this.owner)) {
        if (shouldShow) {
          // The FSIntroRefreshSequence animation now shows the element on refresh (200ms duration)
          // We'll also set it immediately and again after to ensure it stays visible
          // console.log("[ShowIntroElementBehavior] Setting visible=true, alpha=1 for", this.owner.name, "(immediate)");
          this.owner.isVisible = true;
          this.owner.alpha = 1;
          // console.log("[ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha, "(immediate)");

          // Set again after animation sequence completes (multiple checks to ensure it stays visible)
          const checkAndSetVisible = (delay: number, checkNum: number) => {
            setTimeout(() => {
              if (Zen.Utilities.exists(this.owner)) {
                const stillShouldShow =
                  this.getShowOnRefreshFromStorage() &&
                  !(
                    Zen.DataManager.getValue<boolean>(
                      ShowIntroElementBehavior.FS_SPINS_PLAYED_KEY
                    ) === true
                  ) &&
                  !this.isInGameplayState(
                    Zen.DataManager.getValue<string>(
                      Zen.Slots.GameServiceData.GAME_STATE
                    )
                  );

                const currentVisible = this.owner.isVisible;
                const currentAlpha = this.owner.alpha;

                if (stillShouldShow) {
                  if (!currentVisible || currentAlpha < 1) {
                    // console.log(
                    //   `[ShowIntroElementBehavior] [CHECK ${checkNum}] Element not visible! Current: visible=${currentVisible}, alpha=${currentAlpha}. Fixing...`
                    // );
                    this.owner.isVisible = true;
                    this.owner.alpha = 1;
                    // console.log(
                    //   `[ShowIntroElementBehavior] [CHECK ${checkNum}] After fix - visible:`,
                    //   this.owner.isVisible,
                    //   "alpha:",
                    //   this.owner.alpha
                    // );
                  } else {
                    // console.log(
                    //   `[ShowIntroElementBehavior] [CHECK ${checkNum}] Element is visible - visible:`,
                    //   currentVisible,
                    //   "alpha:",
                    //   currentAlpha
                    // );
                  }
                } else {
                  // console.log(
                  //   `[ShowIntroElementBehavior] [CHECK ${checkNum}] Conditions changed - hiding`,
                  //   this.owner.name
                  // );
                  this.owner.isVisible = false;
                  this.owner.alpha = 0;
                }
              }
            }, delay);
          };

          // Check at multiple intervals to catch any hiding
          checkAndSetVisible(300, 1);
          checkAndSetVisible(500, 2);
          checkAndSetVisible(1000, 3);
          checkAndSetVisible(2000, 4);
        } else {
          // User has started playing - hide intro element immediately and after animation
          // console.log("[ShowIntroElementBehavior] Setting visible=false, alpha=0 for", this.owner.name);
          this.owner.isVisible = false;
          this.owner.alpha = 0;
          // console.log("[ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);

          // Also hide after animation sequence completes to override it showing
          setTimeout(() => {
            if (Zen.Utilities.exists(this.owner)) {
              // console.log("[ShowIntroElementBehavior] [AFTER ANIMATION] Ensuring hidden for", this.owner.name);
              this.owner.isVisible = false;
              this.owner.alpha = 0;
              // console.log("[ShowIntroElementBehavior] [AFTER ANIMATION] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
            }
          }, 300);
        }
      }
      return false;
    }

    /**
     * Called when first spin starts - hide intro elements.
     */
    private onSpinOut(message?: Zen.IMessage): boolean {
      // console.log("[ShowIntroElementBehavior] onSpinOut called", this.owner?.name);
      if (Zen.Utilities.exists(this.owner)) {
        // console.log("[ShowIntroElementBehavior] Setting visible=false, alpha=0 for", this.owner.name);
        this.owner.isVisible = false;
        this.owner.alpha = 0;
        // console.log("[ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
      }
      return false;
    }

    /**
     * Called when summary screen shows - hide intro elements.
     */
    private onShowSummary(message?: Zen.IMessage): boolean {
      // console.log("[ShowIntroElementBehavior] onShowSummary called", this.owner?.name);
      if (Zen.Utilities.exists(this.owner)) {
        // console.log("[ShowIntroElementBehavior] Setting visible=false, alpha=0 for", this.owner.name);
        this.owner.isVisible = false;
        this.owner.alpha = 0;
        // console.log("[ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
      }
      return false;
    }

    /**
     * Called when transitioning away - hide element.
     */
    private onHideElement(message?: Zen.IMessage): boolean {
      // console.log("[ShowIntroElementBehavior] onHideElement called", this.owner?.name);
      if (Zen.Utilities.exists(this.owner)) {
        // console.log("[ShowIntroElementBehavior] Setting visible=false, alpha=0 for", this.owner.name);
        this.owner.isVisible = false;
        this.owner.alpha = 0;
        // console.log("[ShowIntroElementBehavior] After set - visible:", this.owner.isVisible, "alpha:", this.owner.alpha);
      }
      return false;
    }

    /**
     * Gets the show on refresh flag from localStorage.
     * Returns true if intro should be shown on refresh, false otherwise.
     */
    private getShowOnRefreshFromStorage(): boolean {
      try {
        const value = Zen.LocalStorageManager.getItem(
          ShowIntroElementBehavior.FS_INTRO_SHOW_ON_REFRESH_KEY
        );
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
      ShowIntroElementBehaviorConfig,
      ShowIntroElementBehavior,
      "showIntroElementBehavior"
    )
  );
}
