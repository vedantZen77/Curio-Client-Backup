module Game {
  /**
   * Configuration for UltimateMaxwaysDetectionBehavior.
   */
  export class UltimateMaxwaysDetectionBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Detects when ultimate maxways (262144 ways or all reels have 8 symbols) is reached
   * and triggers the ultimate maxways animation.
   */
  export class UltimateMaxwaysDetectionBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Ultimate maxways value (8^6 = 262144)
     */
    private static readonly ULTIMATE_MAXWAYS: number = 262144;

    /**
     * Ultimate reel height (8 symbols per reel)
     */
    private static readonly ULTIMATE_REEL_HEIGHT: number = 8;

    /**
     * Number of reels in the game
     */
    private static readonly NUM_REELS: number = 6;

    public constructor(config: UltimateMaxwaysDetectionBehaviorConfig) {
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

      this.owner = owner as Zen.GameObject;

      // Reset BOTH flags when a new round starts
      this.subscribe(Zen.Slots.ReelMessage.SPIN_START, this.onSpinStart.bind(this));

      // Check when server response is received - this is the ONLY point where we check
      // to ensure the animation plays once before symbols land
      this.subscribe(Zen.ServerMessage.RECEIVED_RESPONSE, this.onResponseReceived.bind(this));
    }

    /**
     * Called when a new spin starts - reset BOTH the playing flag AND the "played this round" flag
     */
    private onSpinStart(message?: Zen.IMessage): boolean {
      // Reset the "currently playing" flag
      Zen.DataManager.setValue(Game.UltimateMaxways.Data.ANIMATION_PLAYING, false);
      
      // Reset the "has been played this round" flag
      Zen.DataManager.setValue(Game.UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND, false);
      
      // console.log('[UltimateMaxwaysDetection] Spin started - reset both flags');
      return false;
    }

    /**
     * Called when server response is received (after reel heights are calculated).
     * This is the ONLY check point to ensure animation plays exactly once before symbols start landing.
     */
    private onResponseReceived(message?: Zen.IMessage): boolean {
      // Brief delay to ensure all data is properly set
      setTimeout(() => {
        this.checkUltimateMaxways();
      }, 100);
      return false;
    }

    /**
     * Checks if ultimate maxways conditions are met and triggers animation.
     */
    private checkUltimateMaxways(): void {
      // FIRST: Check if animation has already been played this round
      const hasPlayedThisRound = Zen.DataManager.getValue<boolean>(
        Game.UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND
      );

      if (hasPlayedThisRound) {
        // console.log('[UltimateMaxwaysDetection] Animation already played this round, skipping');
        return;
      }

      // SECOND: Check if animation is currently playing
      const isCurrentlyPlaying = Zen.DataManager.getValue<boolean>(
        Game.UltimateMaxways.Data.ANIMATION_PLAYING
      );

      if (isCurrentlyPlaying) {
        // console.log('[UltimateMaxwaysDetection] Animation currently playing, skipping');
        return;
      }

      // Method 1: Check maxways count
      const maxwaysCounts = Zen.DataManager.getValue<number[]>(Zen.Slots.Maxways.MaxwaysData.MAXWAYS_COUNTS);
      if (Zen.Utilities.exists(maxwaysCounts) && maxwaysCounts.length > 0) {
        const finalMaxways = maxwaysCounts[maxwaysCounts.length - 1];
        if (finalMaxways === UltimateMaxwaysDetectionBehavior.ULTIMATE_MAXWAYS) {
          // console.log('[UltimateMaxwaysDetection] Ultimate maxways detected via count:', finalMaxways);
          this.triggerUltimateMaxwaysAnimation();
          return;
        }
      }

      // Method 2: Check extended reel heights first (all reels have 8 symbols)
      const extendedReelHeights = Zen.DataManager.getValue<number[]>(Zen.Slots.Maxways.MaxwaysData.EXTENDED_REEL_HEIGHTS);
      if (Zen.Utilities.exists(extendedReelHeights) && extendedReelHeights.length === UltimateMaxwaysDetectionBehavior.NUM_REELS) {
        const allReelsAtMax = extendedReelHeights.every((height: number) => height === UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT);
        if (allReelsAtMax) {
          // console.log('[UltimateMaxwaysDetection] Ultimate maxways detected via extended reel heights');
          this.triggerUltimateMaxwaysAnimation();
          return;
        }
      }

      // Method 2b: Check regular reel heights as fallback (all reels have 8 symbols)
      const reelHeights = Zen.DataManager.getValue<number[]>(Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS);
      if (Zen.Utilities.exists(reelHeights) && reelHeights.length === UltimateMaxwaysDetectionBehavior.NUM_REELS) {
        const allReelsAtMax = reelHeights.every((height: number) => height === UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT);
        if (allReelsAtMax) {
          // console.log('[UltimateMaxwaysDetection] Ultimate maxways detected via reel heights');
          this.triggerUltimateMaxwaysAnimation();
          return;
        }
      }

      // Method 3: Check spin result directly by counting symbols per reel
      const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>(Zen.Slots.SlotData.SPIN_RESULT);
      if (Zen.Utilities.exists(spinResult) && Zen.Utilities.exists(spinResult.reelState)) {
        // Prefer structures where reelState contains an array of per-reel data or a symbolList
        try {
          // Case A: symbolList (column-major list)
          if (Zen.Utilities.exists(spinResult.reelState.symbolList)) {
            const symbolList = spinResult.reelState.symbolList;
            if (Zen.Utilities.exists(symbolList) && symbolList.length >= UltimateMaxwaysDetectionBehavior.NUM_REELS * UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT) {
              const columnCount = UltimateMaxwaysDetectionBehavior.NUM_REELS;
              const rowCount = UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT;
              const validSymbols = symbolList.filter((s: any) => Zen.Utilities.exists(s));
              if (validSymbols.length >= columnCount * rowCount) {
                let allReelsHave8 = true;
                for (let reel = 0; reel < columnCount; reel++) {
                  let reelSymbolCount = 0;
                  for (let row = 0; row < rowCount; row++) {
                    const index = reel * rowCount + row;
                    if (index < symbolList.length && Zen.Utilities.exists(symbolList[index])) {
                      reelSymbolCount++;
                    }
                  }
                  if (reelSymbolCount !== rowCount) {
                    allReelsHave8 = false;
                    break;
                  }
                }
                if (allReelsHave8) {
                  // console.log('[UltimateMaxwaysDetection] Ultimate maxways detected via symbol list');
                  this.triggerUltimateMaxwaysAnimation();
                  return;
                }
              }
            }
          }

          // Case B: reelState as array of per-reel objects with visibleSymbols/symbols/height
          if (Array.isArray(spinResult.reelState) && spinResult.reelState.length === UltimateMaxwaysDetectionBehavior.NUM_REELS) {
            const reelStates = spinResult.reelState;
            const allReelsAtMax = reelStates.every((rs: any) => {
              if (!rs) return false;
              if (Zen.Utilities.exists(rs.visibleSymbols) && Array.isArray(rs.visibleSymbols)) {
                return rs.visibleSymbols.length === UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT;
              }
              if (Zen.Utilities.exists(rs.symbols) && Array.isArray(rs.symbols)) {
                return rs.symbols.length === UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT;
              }
              if (Zen.Utilities.exists(rs.height) && typeof rs.height === 'number') {
                return rs.height === UltimateMaxwaysDetectionBehavior.ULTIMATE_REEL_HEIGHT;
              }
              return false;
            });
            if (allReelsAtMax) {
              // console.log('[UltimateMaxwaysDetection] Ultimate maxways detected via reel states');
              this.triggerUltimateMaxwaysAnimation();
              return;
            }
          }
        } catch (e) {
          // defensive: if structure unexpected, don't trigger
          // console.warn('[UltimateMaxwaysDetection] Unexpected spinResult structure', e);
        }
      }
    }

    /**
     * Triggers the ultimate maxways animation.
     */
    private triggerUltimateMaxwaysAnimation(): void {
      // Double-check both flags before triggering
      const hasPlayedThisRound = Zen.DataManager.getValue<boolean>(Game.UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND);
      const isCurrentlyPlaying = Zen.DataManager.getValue<boolean>(Game.UltimateMaxways.Data.ANIMATION_PLAYING);
      
      if (hasPlayedThisRound || isCurrentlyPlaying) {
        // console.log('[UltimateMaxwaysDetection] Already played or currently playing, aborting trigger');
        return;
      }

      // Set BOTH flags
      Zen.DataManager.setValue(Game.UltimateMaxways.Data.ANIMATION_PLAYING, true);
      Zen.DataManager.setValue(Game.UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND, true);
      
      // console.log('[UltimateMaxwaysDetection] Triggering animation and setting both flags');
      
      const message = 'Game.Maxways.Operations.DO_PLAY_ULTIMATE_MAXWAYS_ANIMATION';
      Zen.Message.postPriority(message);

      // Verification log
      setTimeout(() => {
        const stillPlaying = Zen.DataManager.getValue<boolean>(Game.UltimateMaxways.Data.ANIMATION_PLAYING);
        const playedThisRound = Zen.DataManager.getValue<boolean>(Game.UltimateMaxways.Data.ANIMATION_PLAYED_THIS_ROUND);
        // console.log('[UltimateMaxwaysDetection] Flag status after trigger - stillPlaying:', stillPlaying, 'playedThisRound:', playedThisRound);
      }, 100);
    }

    public clone(): Zen.IBehavior {
      return new UltimateMaxwaysDetectionBehavior(this._config as UltimateMaxwaysDetectionBehaviorConfig);
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      UltimateMaxwaysDetectionBehaviorConfig,
      UltimateMaxwaysDetectionBehavior,
      'ultimateMaxwaysDetectionBehavior'
    )
  );
}
