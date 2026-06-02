/// <reference path="levelMeterUtils.ts" />

module Game {
  /**
   * Configuration for the level meter trail animation.
   */
  interface TrailConfig {
    /** Delay (seconds) before the trail tween starts after the symbol summary animation begins */
    trailStartDelay: number;
    /** Duration (seconds) of the trail tween from symbol to coin slot */
    trailDuration: number;
    /** Stagger delay (seconds) between sequential trail animations for multiple coins */
    staggerDelay: number;
    /** Easing function name */
    ease: string;
    /** 
     * Default trail color (hex string). 
     * Used if no specific color is mapped for the slot index.
     */
    defaultTrailColor: string;
    /** 
     * Optional map of 1-based slot indices to specific hex colors.
     * e.g., { 1: "#FF0000", 2: "#00FF00" } 
     */
    trailColorsBySlot?: { [slotIndex: number]: string };
    /** Optional messages to post when the trail tween starts */
    messagesOnStart?: string[];
    /** Optional messages to post when the trail tween completes (the trail lands) */
    messagesOnComplete?: string[];
  }

  export const DEFAULT_TRAIL_CONFIG: TrailConfig = {
    trailStartDelay: 0.1,
    trailDuration: 0.4,
    staggerDelay: 0.2,
    ease: "ease_in_out",
    defaultTrailColor: "#FFD700"
  };
  const LEVEL_UP_COIN_TRAIL_SOUND_MESSAGE =
    "Config.Audio.Notifications.LEVEL_UP_COIN_TRAVEL_ANIMATION_STATE";

  /**
   * Manages trail animations from LevelUpCoin symbols on the symbol matrix
   * to their target coin slots in the level meter.
   *
   * Modeled after ATP Main's poseidonPickHandler comet trail approach:
   * - Find particle emitter component
   * - Get source (symbol) and target (coin slot) world positions
   * - Tween emitter spawn position from source to target
   * - On complete, activate the coin slot
   */
  export class LevelMeterTrailAnimator extends Zen.BaseSubscribable {
    private static _instance: LevelMeterTrailAnimator;

    private _trailEmitter: Zen.ParticleEmitterComponent = null;
    private _isPlaying: boolean = false;
    private _activeTweens: Zen.Tween[] = [];
    private _isListeningToSpinStop: boolean = false;
    private _config: TrailConfig = DEFAULT_TRAIL_CONFIG;
    /** Name of the trail entity in the level hierarchy */
    private static readonly TRAIL_ENTITY_NAME: string = "levelMeterTrailEntity";

    private constructor() {
      super();
    }
    /** Name of the particle component on the trail entity */
    private static readonly TRAIL_COMPONENT_NAME: string = "levelMeterTrailParticle";
    /** Name of the symbol matrix */
    private static readonly SYMBOL_MATRIX_NAME: string = "symbolMatrix";

    public static getInstance(): LevelMeterTrailAnimator {
      if (!LevelMeterTrailAnimator._instance) {
        LevelMeterTrailAnimator._instance = new LevelMeterTrailAnimator();
      }
      return LevelMeterTrailAnimator._instance;
    }

    /**
     * Whether a trail animation sequence is currently in progress.
     */
    public get isPlaying(): boolean {
      return this._isPlaying;
    }

    private getTrailEmitter(): Zen.ParticleEmitterComponent {
      if (this._trailEmitter && this._trailEmitter.isLoaded) {
        return this._trailEmitter;
      }

      const activeLevels = Zen.LevelManager.getActiveLevels();
      Zen.Diagnostics.log(
        `[LevelMeterTrail] getTrailEmitter: searching ${activeLevels.length} active level(s) for entity "${LevelMeterTrailAnimator.TRAIL_ENTITY_NAME}"`
      );

      for (const level of activeLevels) {
        const entity = level.getObject(LevelMeterTrailAnimator.TRAIL_ENTITY_NAME);
        if (Zen.Utilities.exists(entity)) {
          const component = entity.getComponentByName<Zen.ParticleEmitterComponent>(
            LevelMeterTrailAnimator.TRAIL_COMPONENT_NAME
          );
          if (Zen.Utilities.exists(component)) {
            this._trailEmitter = component;
            Zen.Diagnostics.log(
              `[LevelMeterTrail] getTrailEmitter: FOUND via entity, isLoaded=${component.isLoaded}`
            );
            return this._trailEmitter;
          }
          Zen.Diagnostics.warn(
            `[LevelMeterTrail] getTrailEmitter: entity found but component "${LevelMeterTrailAnimator.TRAIL_COMPONENT_NAME}" not on it`
          );
        }
      }

      // Fallback: search level-wide component registry
      for (const level of activeLevels) {
        const component = level.getComponentByName<Zen.ParticleEmitterComponent>(
          LevelMeterTrailAnimator.TRAIL_COMPONENT_NAME
        );
        if (Zen.Utilities.exists(component)) {
          this._trailEmitter = component;
          Zen.Diagnostics.log(
            `[LevelMeterTrail] getTrailEmitter: FOUND via level fallback, isLoaded=${component.isLoaded}`
          );
          return this._trailEmitter;
        }
      }

      Zen.Diagnostics.warn("[LevelMeterTrail] getTrailEmitter: component NOT FOUND in any active level");
      return null;
    }

    /**
     * Finds world positions of LevelUpCoin symbols currently on the symbol matrix.
     * Returns an array of positions (one per LevelUpCoin found).
     */
    private findLevelUpCoinPositions(): Zen.Vector3[] {
      const positions: Zen.Vector3[] = [];

      try {
        const matrix = Zen.Slots.SymbolMatrix.getInstance(
          LevelMeterTrailAnimator.SYMBOL_MATRIX_NAME
        );
        if (!matrix) {
          Zen.Diagnostics.warn("[LevelMeterTrail] findLevelUpCoinPositions: symbolMatrix not found");
          return positions;
        }

        const totalSymbols = matrix.size.x * matrix.size.y;
        for (let i = 0; i < totalSymbols; i++) {
          const cell = matrix.getCellAt(i);
          const symbol = cell.getSymbol();

          if (symbol && symbol.symbolName === "LevelUpCoin") {
            const worldTransform = symbol.getWorldTransform();
            if (worldTransform) {
              positions.push(worldTransform.position.clone());
              Zen.Diagnostics.log(
                `[LevelMeterTrail] Found LevelUpCoin at cell ${i}, worldPos=(${worldTransform.position.x.toFixed(1)}, ${worldTransform.position.y.toFixed(1)})`
              );
            }
          }
        }

        Zen.Diagnostics.log(`[LevelMeterTrail] findLevelUpCoinPositions: found ${positions.length} LevelUpCoin(s) across ${totalSymbols} cells`);
      } catch (error) {
        Zen.Diagnostics.warn("[LevelMeterTrail] Error finding LevelUpCoin positions", error);
      }

      return positions;
    }

    /**
     * Finds the world position of a specific coin slot in the level meter.
     * @param slotIndex The 1-based slot index (1-9)
     */
    private findCoinSlotPosition(slotIndex: number): Zen.Vector3 {
      const slotName = "coinSlot_" + slotIndex;

      try {
        for (const level of Zen.LevelManager.getActiveLevels()) {
          const gameObject = level.getObject(slotName);
          if (Zen.Utilities.exists(gameObject)) {
            const worldTransform = gameObject.getWorldTransform();
            if (worldTransform) {
              Zen.Diagnostics.log(
                `[LevelMeterTrail] findCoinSlotPosition: "${slotName}" worldPos=(${worldTransform.position.x.toFixed(1)}, ${worldTransform.position.y.toFixed(1)})`
              );
              return worldTransform.position.clone();
            }
          }
        }
      } catch (error) {
        Zen.Diagnostics.warn(`[LevelMeterTrail] Error finding coin slot position for ${slotName}`, error);
      }

      Zen.Diagnostics.warn(`[LevelMeterTrail] findCoinSlotPosition: "${slotName}" NOT FOUND`);
      return null;
    }

    /**
     * Plays trail animations from LevelUpCoin symbol positions to the target coin slot positions.
     *
     * @param newSlotIndices Array of 1-based slot indices that need to be activated (newly filled)
     * @param onAllComplete Callback invoked after all trail animations complete
     * @param isRefresh Whether this is a refresh/resume (skip trail, activate immediately)
     */
    public playTrails(
      newSlotIndices: number[],
      onAllComplete: () => void,
      isRefresh: boolean = false
    ): void {
      Zen.Diagnostics.log(
        `[LevelMeterTrail] playTrails called: slots=[${newSlotIndices}], isRefresh=${isRefresh}`
      );

      if (isRefresh || !newSlotIndices || newSlotIndices.length === 0) {
        this.activateSlotsImmediately(newSlotIndices);
        if (onAllComplete) {
          onAllComplete();
        }
        return;
      }

      this._isPlaying = true;
      this.clearActiveTweens();
      this.clearSpinStopListener();

      this._isListeningToSpinStop = true;
      Zen.Diagnostics.log("[LevelMeterTrail] Subscribing to WIN_PRESENTATION_END, waiting for all cascades to complete...");

      this.subscribe(
        Zen.Slots.ReelMessage.WIN_PRESENTATION_END,
        (_message: Zen.IMessage) => {
          Zen.Diagnostics.log("[LevelMeterTrail] WIN_PRESENTATION_END received, executing trails (all cascade symbols now on matrix)");
          this.clearSpinStopListener();
          this.executeTrailsAfterSpin(newSlotIndices, onAllComplete);
          return false;
        }
      );
    }

    /**
     * Clears the event listener if it exists.
     */
    private clearSpinStopListener(): void {
      if (this._isListeningToSpinStop) {
        this.unsubscribe(Zen.Slots.ReelMessage.WIN_PRESENTATION_END);
        this._isListeningToSpinStop = false;
      }
    }

    private executeTrailsAfterSpin(
      newSlotIndices: number[],
      onAllComplete: () => void
    ): void {
      if (!newSlotIndices || newSlotIndices.length === 0) {
        this.activateSlotsImmediately(newSlotIndices);
        if (onAllComplete) { onAllComplete(); }
        return;
      }

      const emitter = this.getTrailEmitter();
      if (!emitter || !emitter.isLoaded) {
        Zen.Diagnostics.warn(
          `[LevelMeterTrail] Emitter not available (found=${!!emitter}, loaded=${emitter ? emitter.isLoaded : false}), activating immediately`
        );
        this.activateSlotsImmediately(newSlotIndices);
        if (onAllComplete) { onAllComplete(); }
        return;
      }

      const coinPositions = this.findLevelUpCoinPositions();
      if (coinPositions.length === 0) {
        Zen.Diagnostics.warn("[LevelMeterTrail] No LevelUpCoin symbols on matrix, activating immediately");
        this.activateSlotsImmediately(newSlotIndices);
        if (onAllComplete) { onAllComplete(); }
        return;
      }

      this._isPlaying = true;
      this.clearActiveTweens();

      // Sound should match the number of LevelUpCoin symbols shown, not just newly activated slots.
      // Trail count is still slot-based for UI updates, but we post extra sound events for additional coins.
      const desiredSoundCount = coinPositions.length;
      let postedTrailSoundCount = 0;

      let trailIndex = 0;
      const playNextTrail = () => {
        if (trailIndex >= newSlotIndices.length) {
          this.postAdditionalTrailSoundsIfNeeded(
            desiredSoundCount,
            postedTrailSoundCount
          );
          this._isPlaying = false;
          if (onAllComplete) { onAllComplete(); }
          return;
        }

        const slotIndex = newSlotIndices[trailIndex];
        const sourcePosition = coinPositions[trailIndex % coinPositions.length];
        const targetPosition = this.findCoinSlotPosition(slotIndex);

        if (!targetPosition) {
          Zen.Message.postPriority("Config.LevelMeter.Operations.DO_ACTIVATE_COIN", { slotIndex });
          trailIndex++;
          playNextTrail();
          return;
        }

        Zen.Diagnostics.log(
          `[LevelMeterTrail] Playing trail ${trailIndex + 1}/${newSlotIndices.length}: slot ${slotIndex}`
        );
        trailIndex++;

        const shouldPlayTrailSound = postedTrailSoundCount < desiredSoundCount;
        if (shouldPlayTrailSound) {
          postedTrailSoundCount++;
        }

        this.playSingleTrail(
          emitter,
          sourcePosition,
          targetPosition,
          slotIndex,
          shouldPlayTrailSound,
          () => {
          if (trailIndex < newSlotIndices.length) {
            setTimeout(() => { playNextTrail(); }, this._config.staggerDelay * 1000);
          } else {
            playNextTrail();
          }
        });
      };

      setTimeout(() => { playNextTrail(); }, this._config.trailStartDelay * 1000);
    }

    private playSingleTrail(
      emitter: Zen.ParticleEmitterComponent,
      sourcePosition: Zen.Vector3,
      targetPosition: Zen.Vector3,
      slotIndex: number,
      shouldPlayTrailSound: boolean,
      onComplete: () => void
    ): void {
      const emitterWorldTransform = emitter.getWorldTransform();
      if (!emitterWorldTransform) {
        Zen.Diagnostics.warn(`[LevelMeterTrail] playSingleTrail: emitter has no world transform, slot ${slotIndex}`);
        Zen.Message.postPriority("Config.LevelMeter.Operations.DO_ACTIVATE_COIN", { slotIndex });
        if (onComplete) { onComplete(); }
        return;
      }

      const sourceLocal = sourcePosition
        .clone()
        .subtract(emitterWorldTransform.position)
        .divide(emitterWorldTransform.scale);

      const targetLocal = targetPosition
        .clone()
        .subtract(emitterWorldTransform.position)
        .divide(emitterWorldTransform.scale);

      Zen.Diagnostics.log(
        `[LevelMeterTrail] playSingleTrail slot ${slotIndex}: ` +
        `srcLocal=(${sourceLocal.x.toFixed(1)},${sourceLocal.y.toFixed(1)}) -> ` +
        `tgtLocal=(${targetLocal.x.toFixed(1)},${targetLocal.y.toFixed(1)}), ` +
        `duration=${this._config.trailDuration}s`
      );

      emitter.updateSpawnPosition(sourceLocal.x, sourceLocal.y);

      let trailColorHex = this._config.defaultTrailColor;
      if (this._config.trailColorsBySlot && this._config.trailColorsBySlot[slotIndex]) {
        trailColorHex = this._config.trailColorsBySlot[slotIndex];
      }

      const tweenTarget = { x: sourceLocal.x, y: sourceLocal.y };

      const tween = Zen.Tween.to(tweenTarget, this._config.trailDuration, { x: targetLocal.x, y: targetLocal.y })
        .onStart(() => {
          Zen.Diagnostics.log(`[LevelMeterTrail] Tween STARTED for slot ${slotIndex}`);
          emitter.isEmitting = true;

          if (shouldPlayTrailSound) {
            Zen.Message.postPriority(LEVEL_UP_COIN_TRAIL_SOUND_MESSAGE, {
              slotIndex,
            });
          }

          const cometColor = Zen.Color.fromString(trailColorHex);
          const internalEmitter: any = (emitter as any).emitter;
          const emitterColor = internalEmitter?.internalData?.startColor?.value;
          if (emitterColor && cometColor) {
            emitterColor.r = cometColor.r;
            emitterColor.g = cometColor.g;
            emitterColor.b = cometColor.b;
          }

          if (this._config.messagesOnStart) {
            for (const msg of this._config.messagesOnStart) {
              Zen.Message.postPriority(msg);
            }
          }
        })
        .onUpdate(() => {
          emitter.updateSpawnPosition(tweenTarget.x, tweenTarget.y);
        })
        .onComplete(() => {
          Zen.Diagnostics.log(`[LevelMeterTrail] Tween COMPLETE for slot ${slotIndex}, activating coin`);
          emitter.updateSpawnPosition(0, 0);
          emitter.isEmitting = false;

          if (this._config.messagesOnComplete) {
            for (const msg of this._config.messagesOnComplete) {
              Zen.Message.postPriority(msg);
            }
          }

          Zen.Message.postPriority("Config.LevelMeter.Operations.DO_ACTIVATE_COIN", { slotIndex });

          if (onComplete) { onComplete(); }
        });

      this._activeTweens.push(tween);
    }

    private postAdditionalTrailSoundsIfNeeded(
      desiredSoundCount: number,
      alreadyPostedCount: number
    ): void {
      const remaining = Math.max(0, desiredSoundCount - alreadyPostedCount);
      if (remaining <= 0) {
        return;
      }

      for (let i = 0; i < remaining; i++) {
        const delayMs = Math.max(0, this._config.staggerDelay * 1000 * i);
        setTimeout(() => {
          Zen.Message.postPriority(LEVEL_UP_COIN_TRAIL_SOUND_MESSAGE, {
            extraTrailSound: true,
            sequence: alreadyPostedCount + i + 1,
          });
        }, delayMs);
      }
    }

    /**
     * Activates coin slots immediately without trail animation.
     */
    private activateSlotsImmediately(slotIndices: number[]): void {
      if (!slotIndices) {
        return;
      }
      for (const slotIndex of slotIndices) {
        Zen.Message.postPriority(
          "Config.LevelMeter.Operations.DO_ACTIVATE_COIN",
          { slotIndex: slotIndex }
        );
      }
    }

    /**
     * Clears any in-progress trail tweens.
     */
    private clearActiveTweens(): void {
      for (const tween of this._activeTweens) {
        if (tween) {
          tween.destroy();
        }
      }
      this._activeTweens = [];
    }

    /**
     * Destroys the trail animator and cleans up.
     */
    public destroy(): void {
      this.clearActiveTweens();
      this.clearSpinStopListener();
      this._trailEmitter = null;
      this._isPlaying = false;
      super.destroy();
    }
  }
}
