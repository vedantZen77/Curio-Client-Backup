module Game {
  /**
   * Configuration for HideSummaryNumBgOnNoWinBehavior.
   */
  export class HideSummaryNumBgOnNoWinBehaviorConfig extends Zen.BaseBehaviorConfig {
    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
    }
  }

  /**
   * Hides FSMessageNum_BG component when free spins end with 0 win.
   * 
   * Behavior:
   * - Hides element when summary screen is displayed AND win amount is 0
   * - Shows element when win amount > 0 (normal summary behavior)
   */
  export class HideSummaryNumBgOnNoWinBehavior extends Zen.BaseBehavior {
    /**
     * Casted owner reference.
     */
    public owner: Zen.GameObject;

    public constructor(config: HideSummaryNumBgOnNoWinBehaviorConfig) {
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

      // Subscribe to summary screen messages with no win to hide element
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN}",
        this.onHideElement.bind(this)
      );
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN",
        this.onHideElement.bind(this)
      );

      // Subscribe to summary screen messages with win to show element (normal behavior)
      this.subscribe(
        "Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL",
        this.onShowElement.bind(this)
      );
      this.subscribe(
        "${Game.Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH}",
        this.onShowElement.bind(this)
      );
    }

    public destroy(): void {
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new HideSummaryNumBgOnNoWinBehavior(this._config as HideSummaryNumBgOnNoWinBehaviorConfig);
    }

    /**
     * Called when summary screen with no win should hide this element.
     */
    private onHideElement(message?: Zen.IMessage): boolean {
      if (Zen.Utilities.exists(this.owner)) {
        this.owner.isVisible = false;
        this.owner.alpha = 0;
      }
      return false;
    }

    /**
     * Called when summary screen with win should show this element.
     */
    private onShowElement(message?: Zen.IMessage): boolean {
      // Don't force show - let the existing showIntroAndSummaryElementBehavior handle visibility
      // This just ensures we don't hide it when there's a win
      return false;
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      HideSummaryNumBgOnNoWinBehaviorConfig,
      HideSummaryNumBgOnNoWinBehavior,
      "hideSummaryNumBgOnNoWinBehavior"
    )
  );
}

