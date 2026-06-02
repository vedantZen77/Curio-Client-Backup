/// <reference path="../../../Zen.Slots/src/dataTypes/messages.ts" />
/// <reference path="../../data/gameDataContainer.ts" />
/// <reference path="../../enums/gameStates.ts" />

module Game {
  /**
   * Configuration for FreeSpinsChoiceKeyboardBehavior.
   */
  export class FreeSpinsChoiceKeyboardBehaviorConfig extends Zen.BaseBehaviorConfig {
    public scaleMultiplier: number = 1.1;
    public scaleAnimationDuration: number = 0.2;

    public populateFromJson(jsonConfiguration: any): void {
      super.populateFromJson(jsonConfiguration);
      
      if (Zen.Utilities.exists(jsonConfiguration.scaleMultiplier)) {
        this.scaleMultiplier = Number(jsonConfiguration.scaleMultiplier);
      }
      
      if (Zen.Utilities.exists(jsonConfiguration.scaleAnimationDuration)) {
        this.scaleAnimationDuration = Number(jsonConfiguration.scaleAnimationDuration);
      }
    }
  }

  /**
   * Handles desktop keyboard controls while the FreeSpinsChoice menu is open.
   *  - Tab key cycles through available options with visual feedback (scaling + animation).
   *  - Enter key selects the current option.
   */
  export class FreeSpinsChoiceKeyboardBehavior extends Zen.BaseBehavior {
    private _isMenuOpen: boolean = false;
    private _currentSelectionIndex: number = 0;
    private _previousSelectionIndex: number = -1;
    private _buttonTweens: { [index: number]: any } = {};
    private _hasUsedTab: boolean = false;

    public constructor(config: FreeSpinsChoiceKeyboardBehaviorConfig) {
      super(config);
    }

    public initialize(
      owner: Zen.IComponent,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      // Subscribe to menu show/hide messages
      this.subscribe(
        "Game.FreeSpinsOptionMenu.Operations.SHOW",
        this.onMenuOpen.bind(this)
      );
      this.subscribe(
        "SHOW_FREE_SPINS_OPTION_MENU",
        this.onMenuOpen.bind(this)
      );
      this.subscribe(
        "Game.FreeSpinsOptionMenu.Operations.HIDE",
        this.onMenuClosed.bind(this)
      );
      this.subscribe(
        "HIDE_FREE_SPINS_OPTION_MENU",
        this.onMenuClosed.bind(this)
      );

      // Subscribe to keyboard messages
      this.subscribe(Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind(this));
    }

    public destroy(): void {
      this.destroyAllTweens();
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new FreeSpinsChoiceKeyboardBehavior(
        this._config as FreeSpinsChoiceKeyboardBehaviorConfig
      );
    }

    private onMenuOpen(message?: Zen.IMessage): boolean {
      // Check if menu is actually active
      const isActive = Zen.DataManager.getValue<boolean>(
        Game.FreeSpinsOptionMenu.Data.ACTIVE
      );
      
      if (isActive === true) {
        this._isMenuOpen = true;
        this.resetSelectionIndex();
        this._hasUsedTab = false;
        // Don't scale on menu open - wait for first Tab press
      }
      
      return true;
    }

    private onMenuClosed(message?: Zen.IMessage): boolean {
      this._isMenuOpen = false;
      this.resetAllScales();
      this._previousSelectionIndex = -1;
      this._hasUsedTab = false;
      return true;
    }

    private onKeyDown(message: Zen.IMessage): boolean {
      const event = message?.parcel as KeyboardEvent;
      if (!(event instanceof KeyboardEvent)) {
        return false;
      }

      const keyCode = event.keyCode;

      // Check if FreeSpinsChoice menu is active
      if (!this.isFreeSpinsChoiceActive()) {
        return false;
      }

      // Handle Tab key for navigation
      if (keyCode === 9) {
        // Tab
        event.preventDefault?.();
        event.stopPropagation?.();

        if (!this._isMenuOpen) {
          return false;
        }

        // Block Tab while reels are spinning
        if (this.isReelSpinning()) {
          return true;
        }

        // Mark that Tab has been used and navigate to next option
        this._hasUsedTab = true;
        this.navigateSelections(1);
        return true;
      }

      // Handle Enter key for selection
      if (keyCode === 13) {
        // Enter
        if (!this._isMenuOpen) {
          return false;
        }

        if (this.isReelSpinning()) {
          event.preventDefault?.();
          event.stopPropagation?.();
          return true;
        }

        this.handleEnterKey();
        event.preventDefault?.();
        event.stopPropagation?.();
        return true;
      }

      return false;
    }

    private handleEnterKey(): void {
      // Ensure current selection is valid
      if (this._currentSelectionIndex < 0 || this._currentSelectionIndex > 7) {
        this._currentSelectionIndex = 0;
      }

      // Post selection message with pickIndex
      Zen.Message.postPriority(
        "Game.FreeSpinsOptionMenu.Notifications.ON_OPTION_SELECTED",
        { pickIndex: this._currentSelectionIndex }
      );
    }

    private navigateSelections(direction: number): void {
      // All 8 options are always available
      let nextIndex = this._currentSelectionIndex + direction;
      
      // Wrap around
      if (nextIndex < 0) {
        nextIndex = 7;
      } else if (nextIndex > 7) {
        nextIndex = 0;
      }

      this._currentSelectionIndex = nextIndex;
      this.updateVisualFeedback();
    }

    private updateVisualFeedback(): void {
      // Only update visual feedback if Tab has been used
      if (!this._hasUsedTab) {
        return;
      }

      // Scale down previous selection (with animation for smooth transition)
      if (this._previousSelectionIndex >= 0 && this._previousSelectionIndex <= 7) {
        this.scaleButton(this._previousSelectionIndex, 1.0);
      }

      // Scale up current selection
      if (this._currentSelectionIndex >= 0 && this._currentSelectionIndex <= 7) {
        const config = this._config as FreeSpinsChoiceKeyboardBehaviorConfig;
        this.scaleButton(this._currentSelectionIndex, config.scaleMultiplier);
        // Note: Animation is not played on Tab navigation, only scaling
      }

      this._previousSelectionIndex = this._currentSelectionIndex;
    }

    private scaleButton(index: number, targetScale: number): void {
      const buttonName = `freeSpinsOptionMenu_Btn_${index}`;
      
      // Find button GameObject
      let button: Zen.IGameObject;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        button = level.getObject(buttonName);
        if (button !== undefined) {
          break;
        }
      }

      if (button === undefined) {
        // Button not found, skip scaling
        return;
      }

      const config = this._config as FreeSpinsChoiceKeyboardBehaviorConfig;
      
      // Destroy any existing tween for this specific button before creating a new one
      this.destroyTweenForButton(index);
      
      // Use tween if duration > 0, otherwise instant
      if (config.scaleAnimationDuration > 0) {
        this._buttonTweens[index] = Zen.Tween.to(button, config.scaleAnimationDuration, {
          "transform.scale.x": targetScale,
          "transform.scale.y": targetScale,
        }).onComplete(() => {
          delete this._buttonTweens[index];
        });
      } else {
        // Instant scale
        button.transform.scale.setValues(targetScale, targetScale, 1);
      }
    }

    private scaleButtonInstant(index: number, targetScale: number): void {
      const buttonName = `freeSpinsOptionMenu_Btn_${index}`;
      
      // Find button GameObject
      let button: Zen.IGameObject;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        button = level.getObject(buttonName);
        if (button !== undefined) {
          break;
        }
      }

      if (button === undefined) {
        // Button not found, skip scaling
        return;
      }

      // Scale down instantly (no tween)
      button.transform.scale.setValues(targetScale, targetScale, 1);
    }

    private playOverAnimation(index: number): void {
      const componentName = `freeSpinsOptionMenu_Selection_${index}`;
      
      // Find Spine component
      let component: Zen.SpineAnimationComponent;
      for (const level of Zen.LevelManager.getActiveLevels()) {
        component = level.getComponentByName<Zen.SpineAnimationComponent>(
          componentName
        );
        if (component !== undefined) {
          break;
        }
      }

      if (component === undefined) {
        // Component not found, skip animation
        return;
      }

      // Check if Over animation exists
      if (!component.hasAnimation("Over")) {
        // Animation not found, skip
        return;
      }

      // Play Over animation (non-looping)
      component.play("Over", false, undefined, 0);
    }

    private resetSelectionIndex(): void {
      const selected = Zen.DataManager.getValue<number>(
        Game.FreeSpinsOptionMenu.Data.SELECTED_PICK_INDEX
      );
      
      if (typeof selected === "number" && selected >= 0 && selected <= 7) {
        this._currentSelectionIndex = selected;
      } else {
        this._currentSelectionIndex = 0;
      }
      
      this._previousSelectionIndex = -1;
    }

    private resetAllScales(): void {
      // Reset all button scales to 1.0 (instant)
      for (let i = 0; i < 8; i++) {
        this.scaleButtonInstant(i, 1.0);
      }
    }

    private destroyTweenForButton(index: number): void {
      if (this._buttonTweens[index] !== undefined) {
        this._buttonTweens[index].destroy();
        delete this._buttonTweens[index];
      }
    }

    private destroyAllTweens(): void {
      for (const index in this._buttonTweens) {
        if (this._buttonTweens.hasOwnProperty(index)) {
          this._buttonTweens[index].destroy();
        }
      }
      this._buttonTweens = {};
    }

    private isFreeSpinsChoiceActive(): boolean {
      // Check if menu is active
      const isActive = Zen.DataManager.getValue<boolean>(
        Game.FreeSpinsOptionMenu.Data.ACTIVE
      );
      
      if (isActive !== true) {
        return false;
      }

      // Check game state
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      
      return (
        gameState === GameStates.FREE_SPINS_CHOICE ||
        gameState === GameStates.FREE_SPINS_CHOICE_STARTED
      );
    }

    private isReelSpinning(): boolean {
      return (
        Zen.DataManager.getValue<boolean>(Zen.Slots.GameData.IS_SPINNING) ===
        true
      );
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      FreeSpinsChoiceKeyboardBehaviorConfig,
      FreeSpinsChoiceKeyboardBehavior,
      "freeSpinsChoiceKeyboardBehavior"
    )
  );
}

