module Game {
  /**
   * Configuration for FeatureBuyKeyboardBehavior.
   */
  export class FeatureBuyKeyboardBehaviorConfig extends Zen.BaseBehaviorConfig {
    public scaleMultiplier: number = 1.05;
    public scaleAnimationDuration: number = 0.4;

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
   * Handles desktop keyboard controls while the Feature Buy menu is open.
   *  - Left/Right arrows cycle through available buy options with visual feedback.
   *  - Up/Down arrows adjust the bet value (re-using the standard bet proxy messages).
   *  - Enter key selects option (opens confirmation) or confirms purchase.
   */
  export class FeatureBuyKeyboardBehavior extends Zen.BaseBehavior {
    private static readonly SELECTION_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_DEPRESSED",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_DEPRESSED",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_DEPRESSED",
    ];

    private static readonly SELECTION_OVER_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_OVER",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_OVER",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_OVER",
    ];

    private static readonly SELECTION_OVER_OFF_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_OVER_OFF",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_OVER_OFF",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_OVER_OFF",
    ];

    private static readonly CONFIRMATION_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_DEPRESSED",
    ];

    private static readonly CONFIRMATION_OVER_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_OVER",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_OVER",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_OVER",
    ];

    private static readonly CONFIRMATION_OVER_OFF_MESSAGES: string[] = [
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_OVER_OFF",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_OVER_OFF",
      "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_OVER_OFF",
    ];

    private _isMenuOpen: boolean = false;
    private _isConfirmationMenu: boolean = false;
    private _currentSelectionIndex: number = 0;
    private _previousHoveredIndex: number = -1;
    private _isSummaryActive: boolean = false;
    private _buttonTweens: { [index: number]: any } = {};
    private _hasUsedKeyboard: boolean = false;

    public constructor(config: FeatureBuyKeyboardBehaviorConfig) {
      super(config);
    }

    public initialize(
      owner: Zen.IComponent,
      components: Zen.ComponentDictionary,
      behaviors: Zen.BehaviorDictionary,
      other?: any
    ): void {
      super.initialize(owner, components, behaviors, other);

      this.subscribe(
        "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU",
        this.onSelectionMenuOpen.bind(this)
      );
      this.subscribe(
        "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN",
        this.onConfirmationMenuOpen.bind(this)
      );

      this.subscribe(
        "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU",
        this.onMenuClosed.bind(this)
      );
      this.subscribe(
        "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED",
        this.onMenuClosed.bind(this)
      );
      this.subscribe(
        "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_CONFIRMATION_BUTTON_PRESSED",
        this.onMenuClosed.bind(this)
      );

      for (
        let i = 0;
        i < FeatureBuyKeyboardBehavior.SELECTION_MESSAGES.length;
        i++
      ) {
        const message = FeatureBuyKeyboardBehavior.SELECTION_MESSAGES[i];
        this.subscribe(message, (msg: Zen.IMessage) => {
          this._currentSelectionIndex = i;
          return true;
        });
      }

      // Subscribe to keyboard messages from JSON keystroke behaviors (these consume events before bet panel)
      this.subscribe(
        "FeatureBuy.Keyboard.NavigateLeft",
        this.onNavigateLeft.bind(this)
      );
      this.subscribe(
        "FeatureBuy.Keyboard.NavigateRight",
        this.onNavigateRight.bind(this)
      );
      this.subscribe("FeatureBuy.Keyboard.Enter", this.onKeyDown.bind(this));

      // Also subscribe to KEY_DOWN as fallback (but JSON behaviors should handle it first)
      this.subscribe(Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind(this));

      // Subscribe to summary screen messages
      this.subscribe(
        Game.Transition.Notifications.ON_PLAY_SUMMARY,
        this.onSummaryStart.bind(this)
      );
      this.subscribe(
        Game.Transition.Notifications.ON_PLAY_SUMMARY_REFRESH,
        this.onSummaryStart.bind(this)
      );
      // Also subscribe to summary modal show operations to catch all cases (including refresh)
      this.subscribe(
        Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_MODAL,
        this.onSummaryStart.bind(this)
      );
      this.subscribe(
        Game.Transition.Operations.DO_SHOW_FREE_SPINS_SUMMARY_NO_WIN,
        this.onSummaryStart.bind(this)
      );
      this.subscribe(
        Game.Transition.Notifications.ON_PLAY_SUMMARY_OUTRO,
        this.onSummaryEnd.bind(this)
      );
      this.subscribe(
        Game.Transition.Notifications.ON_TRANSITION_TO_BASE_COMPLETED,
        this.onSummaryEnd.bind(this)
      );
      this.subscribe(
        Game.General.Notifications.ON_GAME_AREA_CLICKED,
        this.onSummaryEnd.bind(this)
      );

      // Check if game is in summary state on initialization (handles refresh case)
      this.checkAndSetSummaryStateOnInit();
    }

    public destroy(): void {
      this.destroyAllTweens();
      super.destroy();
    }

    public clone(): Zen.IBehavior {
      return new FeatureBuyKeyboardBehavior(
        this._config as FeatureBuyKeyboardBehaviorConfig
      );
    }

    private onSelectionMenuOpen(message?: Zen.IMessage): boolean {
      this._isMenuOpen = true;
      this._isConfirmationMenu = false;
      this.resetSelectionIndex();
      this._hasUsedKeyboard = false;
      // Don't scale on menu open - wait for first keyboard navigation
      this.closeBetPanelIfOpen();
      return true;
    }

    private onConfirmationMenuOpen(message?: Zen.IMessage): boolean {
      this._isMenuOpen = true;
      this._isConfirmationMenu = true;
      // Don't scale on confirmation menu open - wait for first keyboard navigation
      this.closeBetPanelIfOpen();
      return true;
    }

    private onMenuClosed(message?: Zen.IMessage): boolean {
      const messageCode = message?.code;
      const confirmationActive =
        this._isConfirmationMenu ||
        Zen.DataManager.getValue<boolean>(
          Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE
        ) === true;

      // ESC on confirmation should return keyboard control to the option menu.
      // Keep menu open and switch out of confirmation mode so Enter continues
      // selecting options after cancel.
      if (
        messageCode ===
        "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_CONFIRMATION_BUTTON_PRESSED"
      ) {
        this._isMenuOpen = true;
        this._isConfirmationMenu = false;
        this.resetSelectionIndex();
        this.updateVisualFeedback();
        return true;
      }

      // The selection->confirmation flow emits ON_FEATURE_BUY_MENU_CLOSED after the
      // confirmation dialog is shown. Keep keyboard state alive so Enter still confirms.
      if (
        messageCode ===
        "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED" &&
        confirmationActive
      ) {
        return true;
      }

      this._isMenuOpen = false;
      this._isConfirmationMenu = false;

      this.resetAllScales();
      this._previousHoveredIndex = -1;
      this._hasUsedKeyboard = false;
      return true;
    }

    private onNavigateLeft(message?: Zen.IMessage): boolean {
      if (!this._isMenuOpen) {
        return false;
      }
      this._hasUsedKeyboard = true;
      this.navigateSelections(-1);
      return true;
    }

    private onNavigateRight(message?: Zen.IMessage): boolean {
      if (!this._isMenuOpen) {
        return false;
      }
      this._hasUsedKeyboard = true;
      this.navigateSelections(1);
      return true;
    }

    private onKeyDown(message: Zen.IMessage): boolean {
      const event = message?.parcel as KeyboardEvent;
      if (!(event instanceof KeyboardEvent)) {
        return false;
      }

      const keyCode = event.keyCode;

      // ------------------------------------------------------------------
      // Summary screen skip logic
      // ------------------------------------------------------------------
      // Check if summary might be active (refresh case) by checking game state,
      // GAME_PLAYABLE, and IS_SPINNING
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const gamePlayable = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.GAME_PLAYABLE
      );
      const isSpinning = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_SPINNING
      );

      // If _isSummaryActive is false but summary conditions detected, set it dynamically
      if (!this._isSummaryActive) {
        const isSummaryState =
          gameState === Game.GameStates.BONUS_COMPLETE_BASE_GAME ||
          gameState === Game.GameStates.FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME;

        if (isSummaryState && !gamePlayable && !isSpinning) {
          this._isSummaryActive = true;
        }
      }

      // If summary is active and Space/Enter pressed, post ON_GAME_AREA_CLICKED to skip
      if (this._isSummaryActive && (keyCode === 32 || keyCode === 13)) {
        // Space or Enter
        Zen.Message.postPriority(Game.General.Notifications.ON_GAME_AREA_CLICKED);
        event.preventDefault?.();
        event.stopPropagation?.();
        return true;
      }

      // ------------------------------------------------------------------
      // Global Tab handling
      // ------------------------------------------------------------------
      // - When in base game and the feature buy menu is closed, Tab opens it.
      // - While the feature buy menu is open, Tab cycles through available options.
      if (keyCode === 9) {
        // Tab
        // Prevent default browser behavior immediately
        event.preventDefault?.();
        event.stopPropagation?.();

        // In confirmation, Tab should not move focus into unrelated layers/scrims.
        // Keep Enter mapped to the active confirmation selection.
        if (this._isMenuOpen && this._isConfirmationMenu) {
          return true;
        }

        // If intro screen is active, completely ignore Tab for feature buy
        if (this.isIntroScreenActive()) {
          return false;
        }

        // Don't allow Tab to open feature buy when FreeSpinsChoice menu is active
        const freeSpinsChoiceActive = Zen.DataManager.getValue<boolean>(
          Game.FreeSpinsOptionMenu.Data.ACTIVE
        );
        if (freeSpinsChoiceActive === true) {
          const currentGameState = Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE
          );
          if (
            currentGameState === Game.GameStates.FREE_SPINS_CHOICE ||
            currentGameState === Game.GameStates.FREE_SPINS_CHOICE_STARTED
          ) {
            // FreeSpinsChoice is active, let it handle Tab instead
            return false;
          }
        }

        // Don't allow Tab to open feature buy when win presentation is active
        if (this.isWinPresentationActive()) {
          // Win presentation is active, block Tab from opening feature buy menu
          return false;
        }

        // Don't allow Tab to open feature buy when ante bet is on
        const anteBetMode = Zen.DataManager.getValue<number>(
          Game.General.Data.ANTIBET_MODE
        );
        if (anteBetMode === 1) {
          // Ante bet is on, block Tab from opening feature buy menu
          return false;
        }

        // Block Tab when summary screen is actually visible
        // Summary screen is visible when:
        // - We're in a summary completion state (FREE_SPINS_COMPLETE, etc.)
        // - AND game is not playable (summary screen is blocking gameplay)
        // - AND not spinning
        // - AND summary is marked as active
        // This allows Tab to work in transition states after summary is dismissed
        const isSummaryCompletionState =
          gameState === Game.GameStates.FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.SUPER_FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.MAX_FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.BONUS_COMPLETE_BASE_GAME ||
          gameState === Game.GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME;
        if (isSummaryCompletionState && !gamePlayable && !isSpinning && this._isSummaryActive) {
          // Summary screen is visible - block Tab until user clicks continue
          return false;
        }

        // Only allow Tab to control Feature Buy when:
        //  - Feature buy is allowed
        //  - Feature buy menu is openable (not during Free Games)
        //  - We are in base game or transition states (BONUS_COMPLETE_BASE_GAME, BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME, FREE_SPINS_COMPLETE)
        const featureBuyAllowed = Zen.DataManager.getValue<boolean>(
          Game.General.Data.IS_FEATURE_BUY_ALLOWED
        );
        const featureBuyMenuOpenable = Zen.DataManager.getValue<boolean>(
          Game.General.Data.IS_FEATURE_BUY_MENU_OPENABLE
        );
        const isBaseGameState =
          Zen.DataManager.getValue<boolean>(
            Zen.Slots.GameData.IS_BASE_GAME_STATE
          ) === true;
        const isTransitionState =
          gameState === Game.GameStates.BASE_GAME ||
          gameState === Game.GameStates.BONUS_COMPLETE_BASE_GAME ||
          gameState === Game.GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME ||
          gameState === Game.GameStates.FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.SUPER_FREE_SPINS_COMPLETE ||
          gameState === Game.GameStates.MAX_FREE_SPINS_COMPLETE;

        // Keep tab-gating based on feature buy availability + state checks.
        // GAME_PLAYABLE can remain false briefly after returning from free spins,
        // which incorrectly blocks opening feature buy before the first base spin.
        if (!featureBuyAllowed || !featureBuyMenuOpenable || (!isBaseGameState && !isTransitionState)) {
          // In free spins or when feature buy is disabled/not openable – do nothing
          return false;
        }

        // Block Tab while reels are spinning
        if (this.isReelSpinning()) {
          return true;
        }

        if (!this._isMenuOpen) {
          // Base game, menu closed – open feature buy selection dialog
          Zen.Message.postPriority(
            "Config.Audio.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN_KEYBOARD"
          );
          Zen.Message.postPriority(
            "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU"
          );
        } else {
          // Menu already open – advance selection to the next available option
          this._hasUsedKeyboard = true;
          this.navigateSelections(1);
        }

        return true;
      }

      // From here on we only care about keys when the menu is open.
      if (!this._isMenuOpen) {
        return false;
      }

      // Do not interfere with arrow keys when bet panel is open.
      // This allows the standard bet panel behaviors to handle them.
      if (this.isBetPanelOpen()) {
        return false;
      }

      if (this.isReelSpinning()) {
        event.preventDefault?.();
        event.stopPropagation?.();
        return true;
      }

      // Keep Enter as the confirmation key for feature buy while the menu is open.
      if (keyCode === 13) {
        // Enter
        this.handleEnterKey();
        event.preventDefault?.();
        event.stopPropagation?.();
        return true;
      }

      // Ignore all other keys.
      return false;
    }

    private handleEnterKey(): void {
      const availableSelections = this.getAvailableSelectionIndexes();
      if (availableSelections.length === 0) {
        return;
      }

      // Ensure current selection is valid
      if (availableSelections.indexOf(this._currentSelectionIndex) === -1) {
        this._currentSelectionIndex = availableSelections[0];
      }

      if (this._isConfirmationMenu) {
        // In confirmation menu, trigger the confirmation button press
        const message =
          FeatureBuyKeyboardBehavior.CONFIRMATION_MESSAGES[
          this._currentSelectionIndex
          ];
        if (message) {
          Zen.Message.postPriority(message);
        }
      } else {
        // SECURITY FIX: Check balance before opening confirmation menu
        const cost = GameUtilities.getFeatureBuyCost(this._currentSelectionIndex);
        const balance = Zen.DataManager.getValue<number>(Zen.Slots.FinancialData.BALANCE);

        if (Zen.Utilities.exists(cost) && Zen.Utilities.exists(balance)) {
          if (balance < cost) {
            // Optional: Play an error sound or show a "Not Enough Balance" tooltip here if desired.
            // For now, we just block the action as requested.
            return;
          }
        }
        // In selection menu, trigger the selection button press (opens confirmation)
        const message =
          FeatureBuyKeyboardBehavior.SELECTION_MESSAGES[
          this._currentSelectionIndex
          ];
        if (message) {
          Zen.Message.postPriority(message);
        }
      }
    }

    private updateVisualFeedback(): void {
      // Only update visual feedback if keyboard has been used
      if (!this._hasUsedKeyboard) {
        // Still post OVER/OVER_OFF messages for hover states, but don't scale
        if (this._previousHoveredIndex >= 0 && this._previousHoveredIndex < 3) {
          if (this._isConfirmationMenu) {
            const overOffMessage =
              FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_OFF_MESSAGES[
              this._previousHoveredIndex
              ];
            if (overOffMessage) {
              Zen.Message.postPriority(overOffMessage);
            }
          } else {
            const overOffMessage =
              FeatureBuyKeyboardBehavior.SELECTION_OVER_OFF_MESSAGES[
              this._previousHoveredIndex
              ];
            if (overOffMessage) {
              Zen.Message.postPriority(overOffMessage);
            }
          }
        }

        if (this._currentSelectionIndex >= 0 && this._currentSelectionIndex < 3) {
          if (this._isConfirmationMenu) {
            const overMessage =
              FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_MESSAGES[
              this._currentSelectionIndex
              ];
            if (overMessage) {
              Zen.Message.postPriority(overMessage);
            }
          } else {
            const overMessage =
              FeatureBuyKeyboardBehavior.SELECTION_OVER_MESSAGES[
              this._currentSelectionIndex
              ];
            if (overMessage) {
              Zen.Message.postPriority(overMessage);
            }
          }
        }
        return;
      }

      // Scale down previous selection (with animation for smooth transition)
      if (this._previousHoveredIndex >= 0 && this._previousHoveredIndex < 3) {
        this.scaleButton(this._previousHoveredIndex, 1.0);

        if (this._isConfirmationMenu) {
          const overOffMessage =
            FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_OFF_MESSAGES[
            this._previousHoveredIndex
            ];
          if (overOffMessage) {
            Zen.Message.postPriority(overOffMessage);
          }
        } else {
          const overOffMessage =
            FeatureBuyKeyboardBehavior.SELECTION_OVER_OFF_MESSAGES[
            this._previousHoveredIndex
            ];
          if (overOffMessage) {
            Zen.Message.postPriority(overOffMessage);
          }
        }
      }

      // Scale up current selection and add hover
      if (this._currentSelectionIndex >= 0 && this._currentSelectionIndex < 3) {
        const config = this._config as FeatureBuyKeyboardBehaviorConfig;
        this.scaleButton(this._currentSelectionIndex, config.scaleMultiplier);

        if (this._isConfirmationMenu) {
          const overMessage =
            FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_MESSAGES[
            this._currentSelectionIndex
            ];
          if (overMessage) {
            Zen.Message.postPriority(overMessage);
          }
        } else {
          const overMessage =
            FeatureBuyKeyboardBehavior.SELECTION_OVER_MESSAGES[
            this._currentSelectionIndex
            ];
          if (overMessage) {
            Zen.Message.postPriority(overMessage);
          }
        }
      }

      this._previousHoveredIndex = this._currentSelectionIndex;
    }

    private resetSelectionIndex(): void {
      const selected = Zen.DataManager.getValue<number>(
        Game.General.Data.SELECTED_FEATURE_BUY_OPTION
      );
      if (typeof selected === "number" && selected >= 0) {
        this._currentSelectionIndex = selected;
      } else {
        const available = this.getAvailableSelectionIndexes();
        this._currentSelectionIndex = available.length > 0 ? available[0] : 0;
      }
      this._previousHoveredIndex = -1;
    }

    private handleSelectionMove(
      direction: number,
      event: KeyboardEvent
    ): boolean {
      if (!this._isMenuOpen || this.isReelSpinning()) {
        return false;
      }

      this._hasUsedKeyboard = true;
      this.navigateSelections(direction);
      event.preventDefault?.();
      event.stopPropagation?.();
      return true;
    }

    private handleFeatureBuyBetAdjust(
      increase: boolean,
      event: KeyboardEvent
    ): boolean {
      if (this.isReelSpinning()) {
        event.preventDefault?.();
        event.stopPropagation?.();
        return true;
      }

      // const messageCode = increase ? "FeatureBuy.Keyboard.IncreaseBet" : "FeatureBuy.Keyboard.DecreaseBet";
      const messageCode = increase
        ? "BetProxy.IncreaseBet"
        : "BetProxy.DecreaseBet";

      Zen.Message.postPriority(messageCode);
      event.preventDefault?.();
      event.stopPropagation?.();
      return true;
    }

    private handleBetPanelAdjust(
      increase: boolean,
      event: KeyboardEvent
    ): boolean {
      return this.handleFeatureBuyBetAdjust(increase, event);
    }

    private navigateSelections(direction: number): void {
      const availableSelections = this.getAvailableSelectionIndexes();

      if (availableSelections.length === 0) {
        return;
      }

      let currentIndexInList = availableSelections.indexOf(
        this._currentSelectionIndex
      );
      if (currentIndexInList === -1) {
        currentIndexInList = 0;
      }

      let nextIndex = currentIndexInList + direction;
      if (nextIndex < 0) {
        nextIndex = availableSelections.length - 1;
      } else if (nextIndex >= availableSelections.length) {
        nextIndex = 0;
      }

      const selection = availableSelections[nextIndex];

      this._currentSelectionIndex = selection;
      this.updateVisualFeedback();
    }

    private getAvailableSelectionIndexes(): number[] {
      const indexes: number[] = [];
      const availabilityKeys: string[] = [
        Game.General.Data.IS_FEATURE_BUY_SELECTION0_AVAILABLE,
        Game.General.Data.IS_FEATURE_BUY_SELECTION1_AVAILABLE,
        Game.General.Data.IS_FEATURE_BUY_SELECTION2_AVAILABLE,
      ];

      for (let i = 0; i < availabilityKeys.length; i++) {
        const key = availabilityKeys[i];
        const isAvailable = Zen.DataManager.getValue<boolean>(key);

        if (isAvailable !== false) {
          indexes.push(i);
        }
      }

      if (indexes.length === 0) {
        indexes.push(0, 1, 2);
      }

      return indexes;
    }

    private closeBetPanelIfOpen(): void {
      Zen.Message.postPriority("HIDE_CONSOLE_BET_PANEL");
      Zen.Message.postPriority("HIDE_CONSOLE_MENU");
    }

    private isReelSpinning(): boolean {
      return (
        Zen.DataManager.getValue<boolean>(Zen.Slots.GameData.IS_SPINNING) ===
        true
      );
    }

    private isIntroScreenActive(): boolean {
      return (
        Zen.DataManager.getValue<boolean>(
          Game.General.Data.INTRO_SCREEN_ACTIVE
        ) === true
      );
    }

    /**
     * Checks if the bet panel is currently open.
     * @returns True if bet panel is open, false otherwise.
     */
    private isBetPanelOpen(): boolean {
      const activePanel = Zen.DataManager.getValue<string>(
        Zen.Console.ConsoleOptions.ACTIVE_PANEL
      );
      return activePanel === "bet";
    }

    /**
     * Whether a win presentation is currently active.
     */
    private isWinPresentationActive(): boolean {
      return Boolean(
        Zen.DataManager.getValue<boolean>(
          Zen.Slots.WinPresentationData.WIN_PRESENTATION_ACTIVE
        ) ||
        Zen.DataManager.getValue<boolean>(
          Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE
        )
      );
    }

    private scaleButton(index: number, targetScale: number): void {
      // Only scale selection menu buttons, not confirmation menu
      if (this._isConfirmationMenu) {
        return;
      }

      const buttonName = `featureBuyMenu_SelectionBtn${index}_UI`;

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

      const config = this._config as FeatureBuyKeyboardBehaviorConfig;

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
      // Only scale selection menu buttons, not confirmation menu
      if (this._isConfirmationMenu) {
        return;
      }

      const buttonName = `featureBuyMenu_SelectionBtn${index}_UI`;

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

      // CRITICAL: Must destroy any existing tween for this button before instant scaling
      // Without this, the tween continues and tries to access the button after it's been
      // instantly scaled, causing "Cannot read properties of undefined (reading 'emit')" error
      this.destroyTweenForButton(index);

      // Scale down instantly (no tween)
      button.transform.scale.setValues(targetScale, targetScale, 1);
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

    private resetAllScales(): void {
      // Reset all selection menu button scales to 1.0 (instant)
      for (let i = 0; i < 3; i++) {
        this.scaleButtonInstant(i, 1.0);
      }
    }

    /**
     * Handles summary screen start messages.
     */
    private onSummaryStart(): boolean {
      this._isSummaryActive = true;
      return true;
    }

    /**
     * Handles summary screen end messages.
     */
    private onSummaryEnd(): boolean {
      this._isSummaryActive = false;
      return true;
    }

    /**
     * Proactively detects if game is in summary state on initialization (handles refresh case).
     */
    private checkAndSetSummaryStateOnInit(): void {
      const gameState = Zen.DataManager.getValue<string>(
        Zen.Slots.GameServiceData.GAME_STATE
      );
      const gamePlayable = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.GAME_PLAYABLE
      );
      const isSpinning = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_SPINNING
      );

      // Check if we're in a summary transition state
      const isSummaryState =
        gameState === Game.GameStates.BONUS_COMPLETE_BASE_GAME ||
        gameState === Game.GameStates.FREE_SPINS_COMPLETE ||
        gameState === Game.GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME;

      // If in summary state and game is not playable and not spinning, summary is likely active
      if (isSummaryState && !gamePlayable && !isSpinning) {
        this._isSummaryActive = true;
      }
    }
  }

  Zen.BehaviorManager.registerFactory(
    new Zen.BehaviorFactory(
      FeatureBuyKeyboardBehaviorConfig,
      FeatureBuyKeyboardBehavior,
      "featureBuyKeyboardBehavior"
    )
  );
}
