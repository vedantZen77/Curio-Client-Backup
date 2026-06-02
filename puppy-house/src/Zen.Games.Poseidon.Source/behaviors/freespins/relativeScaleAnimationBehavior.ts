module Game {
  /**
   * Configuration for RelativeScaleAnimationBehavior.
   */
  export class RelativeScaleAnimationBehaviorConfig extends Zen.BaseBehaviorConfig {
    /**
     * Scale multiplier for the animation (e.g., 1.05 means 5% larger than current scale).
     */
    public scaleMultiplier: number = 1.05;

    /**
     * Duration for each direction of the animation in seconds.
     */
    public duration: number = 2.5;

    /**
     * Messages that start the animation. If not provided, uses default intro messages.
     */
    public startMessages?: string[];

    /**
     * Messages that stop the animation. If not provided, uses default stop messages.
     */
    public stopMessages?: string[];

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      if (jsonConfiguration.scaleMultiplier !== undefined) {
        this.scaleMultiplier = jsonConfiguration.scaleMultiplier;
      }
      if (jsonConfiguration.duration !== undefined) {
        this.duration = jsonConfiguration.duration;
      }
      if (jsonConfiguration.startMessages !== undefined) {
        this.startMessages = jsonConfiguration.startMessages;
      }
      if (jsonConfiguration.stopMessages !== undefined) {
        this.stopMessages = jsonConfiguration.stopMessages;
      }
    }
  }

  /**
   * Smooth scale animation that works relative to the element's current scale.
   * Preserves deviceOverrides and other scale settings by animating relative to the current value.
   */
  export class RelativeScaleAnimationBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Current tween instance for the animation.
     */
    private _currentTween: Zen.Tween = null;

    /**
     * Base scale values (the original scale before animation).
     */
    private _baseScaleX: number = 1;
    private _baseScaleY: number = 1;

    /**
     * Whether the animation is currently active.
     */
    private _isAnimating: boolean = false;

    public constructor(config: RelativeScaleAnimationBehaviorConfig) {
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

      // Don't store scale here - deviceOverrides might not be applied yet
      // We'll read it when animation starts

      const config = this._config as RelativeScaleAnimationBehaviorConfig;

      // console.log("[RelativeScaleAnimationBehavior] Initializing for", this.owner?.name);

      // Subscribe to start messages (use config or defaults)
      const startMessages = config.startMessages || [
        "Config.Transition.Operations.DO_FADE_IN_FREE_SPINS_STARTED_ELEMENTS",
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}"
      ];

      // console.log("[RelativeScaleAnimationBehavior] Subscribing to start messages:", startMessages);

      startMessages.forEach((message: string) => {
        this.subscribe(message, this.onStartAnimation.bind(this));
      });

      // Subscribe to stop messages (use config or defaults)
      const stopMessages = config.stopMessages || [
        "Config.FreeSpins.Notifications.ON_FREE_SPINS_STARTED_SPIN_OUT",
        "${Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL}",
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO}",
        "${Game.Transition.Operations.DO_TRANSITION_TO_BASE}"
      ];

      // console.log("[RelativeScaleAnimationBehavior] Subscribing to stop messages:", stopMessages);

      stopMessages.forEach((message: string) => {
        this.subscribe(message, this.onStopAnimation.bind(this));
      });
    }

    public destroy(): void {
      this.onStopAnimation();
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new RelativeScaleAnimationBehavior(
        this._config as RelativeScaleAnimationBehaviorConfig
      );
    }

    /**
     * Starts the scale animation.
     */
    private onStartAnimation(message?: Zen.IMessage): boolean {
      // console.log("[RelativeScaleAnimationBehavior] onStartAnimation called for", this.owner?.name);
      
      if (!Zen.Utilities.exists(this.owner) || !this.owner.transform) {
        // console.log("[RelativeScaleAnimationBehavior] Owner or transform missing");
        return false;
      }

      // Get current scale (respecting deviceOverrides that are now applied)
      const currentScaleX = this.owner.transform.scale ? this.owner.transform.scale.x : 1;
      const currentScaleY = this.owner.transform.scale ? this.owner.transform.scale.y : 1;

      // console.log("[RelativeScaleAnimationBehavior] Current scale:", currentScaleX, currentScaleY);

      // Always update base scale from current scale (deviceOverrides are now applied)
      // Update BEFORE stopping animation so onStopAnimation resets to correct base scale
      this._baseScaleX = currentScaleX;
      this._baseScaleY = currentScaleY;

      // Calculate target scale (base scale * multiplier)
      const config = this._config as RelativeScaleAnimationBehaviorConfig;
      const targetScaleX = this._baseScaleX * config.scaleMultiplier;
      const targetScaleY = this._baseScaleY * config.scaleMultiplier;

      // console.log("[RelativeScaleAnimationBehavior] Target scale:", targetScaleX, targetScaleY, "multiplier:", config.scaleMultiplier);

      // Stop any existing animation (will reset to base scale which is now correct)
      this.onStopAnimation();

      // Start the animation loop
      this._isAnimating = true;
      this.animateScale(this._baseScaleX, this._baseScaleY, targetScaleX, targetScaleY, config.duration);

      return false;
    }

    /**
     * Stops the scale animation and resets to base scale.
     */
    private onStopAnimation(message?: Zen.IMessage): boolean {
      this._isAnimating = false;

      if (this._currentTween && !this._currentTween.isDestroyed) {
        this._currentTween.destroy();
        this._currentTween = null;
      }

      // Reset to base scale
      if (Zen.Utilities.exists(this.owner) && this.owner.transform) {
        if (this.owner.transform.scale) {
          this.owner.transform.scale.x = this._baseScaleX;
          this.owner.transform.scale.y = this._baseScaleY;
        }
      }

      return false;
    }

    /**
     * Animates the scale from current to target, then back, looping.
     */
    private animateScale(
      fromX: number,
      fromY: number,
      toX: number,
      toY: number,
      duration: number
    ): void {
      if (!this._isAnimating || !Zen.Utilities.exists(this.owner) || !this.owner.transform) {
        // console.log("[RelativeScaleAnimationBehavior] Cannot animate - isAnimating:", this._isAnimating, "owner exists:", Zen.Utilities.exists(this.owner));
        return;
      }

      // Set initial scale
      if (this.owner.transform.scale) {
        this.owner.transform.scale.x = fromX;
        this.owner.transform.scale.y = fromY;
      }

      // Get ease function from InterpolateMap (keys are uppercase)
      const ease = Zen.Interpolate.InterpolateMap["EASE_IN_OUT"];
      
      if (!ease || typeof ease !== "function") {
        console.error("[RelativeScaleAnimationBehavior] Ease function not found or invalid!");
        return;
      }

      // console.log("[RelativeScaleAnimationBehavior] Creating tween from", fromX, fromY, "to", toX, toY, "duration:", duration);

      // Create tween with bounce and loop for smooth zoom in/out
      this._currentTween = Zen.Tween.to(
        this.owner.transform.scale,
        duration,
        {
          x: toX,
          y: toY
        },
        {
          ease: ease,
          bounce: true,
          loop: true
        }
      );

      if (!this._currentTween) {
        // console.error("[RelativeScaleAnimationBehavior] Failed to create tween!");
      } else {
        // console.log("[RelativeScaleAnimationBehavior] Tween created successfully");
      }
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      RelativeScaleAnimationBehaviorConfig,
      RelativeScaleAnimationBehavior,
      "relativeScaleAnimationBehavior"
    )
  );
}

