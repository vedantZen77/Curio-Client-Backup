module Game {
  /**
   * Configuration for UltimateMaxwaysZIndexBehavior.
   */
  export class UltimateMaxwaysZIndexBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Manages z-index of content containers to ensure ultimate maxways animation appears on top.
   */
  export class UltimateMaxwaysZIndexBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    /**
     * Reference to the parent container (shakeContainer) that contains both slidingContainerUpper and slidingContainerLower.
     */
    private _parentContainer: Zen.GameObject;

    /**
     * Reference to slidingContainerUpper (contains ultimate maxways animation).
     */
    private _slidingContainerUpper: Zen.GameObject;

    /**
     * Reference to slidingContainerLower (contains reel container and other content).
     */
    private _slidingContainerLower: Zen.GameObject;

    /**
     * Original z-index of slidingContainerUpper (stored to restore later).
     */
    private _originalUpperIndex: number = -1;

    /**
     * Original z-index of slidingContainerLower (stored to restore later).
     */
    private _originalLowerIndex: number = -1;

    public constructor(config: UltimateMaxwaysZIndexBehaviorConfig) {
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

      // Find the parent container (shakeContainer)
      this._parentContainer = this.findParentContainer();
      if (!this._parentContainer) {
        console.warn("[UltimateMaxwaysZIndex] Could not find parent container");
        return;
      }

      // Find slidingContainerUpper and slidingContainerLower
      this._slidingContainerUpper = this.findChildByName(
        this._parentContainer,
        "slidingContainerUpper"
      );
      this._slidingContainerLower = this.findChildByName(
        this._parentContainer,
        "slidingContainerLower"
      );

      if (!this._slidingContainerUpper || !this._slidingContainerLower) {
        console.warn(
          "[UltimateMaxwaysZIndex] Could not find sliding containers"
        );
        return;
      }

      // Store original indices
      this._originalUpperIndex = this._parentContainer.children.indexOf(
        this._slidingContainerUpper
      );
      this._originalLowerIndex = this._parentContainer.children.indexOf(
        this._slidingContainerLower
      );

      // Subscribe to messages
      this.subscribe(
        "Game.Maxways.Operations.DO_PLAY_ULTIMATE_MAXWAYS_ANIMATION",
        this.onShowAnimation.bind(this)
      );

      this.subscribe(
        "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION",
        this.onHideAnimation.bind(this)
      );
    }

    /**
     * Finds the parent container (shakeContainer) by traversing up the hierarchy.
     */
    private findParentContainer(): Zen.GameObject {
      let current: Zen.IGameObject = this.owner as Zen.GameObject;

      // Traverse up to find shakeContainer
      while (current) {
        const parent = current.getParent();
        if (!parent || !(parent instanceof Zen.GameObject)) {
          break;
        }

        const parentGameObject = parent as Zen.GameObject;

        // Check if this parent has both slidingContainerUpper and slidingContainerLower as children
        const hasUpper =
          this.findChildByName(parentGameObject, "slidingContainerUpper") !==
          null;
        const hasLower =
          this.findChildByName(parentGameObject, "slidingContainerLower") !==
          null;

        if (hasUpper && hasLower) {
          return parentGameObject;
        }

        current = parent;
      }

      return null;
    }

    /**
     * Finds a child by name recursively.
     */
    private findChildByName(
      parent: Zen.GameObject,
      name: string
    ): Zen.GameObject {
      if (!parent || !parent.children) {
        return null;
      }

      for (const child of parent.children) {
        if (child.name === name && child instanceof Zen.GameObject) {
          return child as Zen.GameObject;
        }
      }

      return null;
    }

    /**
     * Called when animation should be shown - moves ultimate maxways container to top.
     */
    private onShowAnimation(message?: Zen.IMessage): boolean {
      if (
        !this._parentContainer ||
        !this._slidingContainerUpper ||
        !this._slidingContainerLower
      ) {
        return false;
      }

      // Move slidingContainerUpper to the top (highest index = renders on top)
      const maxIndex = this._parentContainer.children.length - 1;
      this._parentContainer.setChildIndex(
        this._slidingContainerUpper,
        maxIndex
      );

      console.log(
        "[UltimateMaxwaysZIndex] Moved ultimate maxways container to top"
      );
      return false;
    }

    /**
     * Called when animation should be hidden - restores original z-order.
     */
    private onHideAnimation(message?: Zen.IMessage): boolean {
      if (
        !this._parentContainer ||
        !this._slidingContainerUpper ||
        !this._slidingContainerLower
      ) {
        return false;
      }

      // Restore original indices
      if (
        this._originalUpperIndex >= 0 &&
        this._originalUpperIndex < this._parentContainer.children.length
      ) {
        this._parentContainer.setChildIndex(
          this._slidingContainerUpper,
          this._originalUpperIndex
        );
      }

      if (
        this._originalLowerIndex >= 0 &&
        this._originalLowerIndex < this._parentContainer.children.length
      ) {
        this._parentContainer.setChildIndex(
          this._slidingContainerLower,
          this._originalLowerIndex
        );
      }

      console.log("[UltimateMaxwaysZIndex] Restored original z-order");
      return false;
    }

    public clone(): Zen.IBehavior {
      return new UltimateMaxwaysZIndexBehavior(
        this._config as UltimateMaxwaysZIndexBehaviorConfig
      );
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      UltimateMaxwaysZIndexBehaviorConfig,
      UltimateMaxwaysZIndexBehavior,
      "ultimateMaxwaysZIndexBehavior"
    )
  );
}
