module Zen.Console {
  /**
   * Bet desktop panel.
   */
  export class BetPopupPanel extends BasePopupPanel {
    private _componentMap: Zen.ComponentDictionary;
    private _behaviorMap: Zen.BehaviorDictionary;

    private _scrollUpButtonName: string;
    private _scrollDownButtonName: string;
    private _scrollStepAmount: number;
    private _betLabelName: string;
    private _buttonGridName: string;
    private _quickJumpValues: number[];
    private _scrollTweenValue: number = 0;
    private _buttonGrid: DesktopConsolePanelGridBet;
    private _buttonColumnCount: number;
    private _buttonColumnLookup: number[];
    private _numBetsNeededForBetScrollDisplay: number;
    private _numQuickJumpValues: number;
    private _betChanged: boolean = false;
    private _forceScroll: boolean = false;
    private _displayHeight: number;

    /** String used for subscribing to dynamically instantiated labels. Index is added as a suffix later.
     * (Example: 3 can be added to have a value of BET_PANEL_BET_CLICKED_3)
     */
    private _baseLabelMessageString: string = "BET_PANEL_BET_CLICKED_";

    /**
     * Scroll up button.
     */
    protected _scrollUpButton: UIButton;

    /**
     * Scroll down button.
     */
    protected _scrollDownButton: UIButton;

    /**
     * Every quick bet jump label
     */
    protected _betLabels: UILabel[];

    /**
     * Creates a new instance of this game object using the provided configuration.
     * @param config The configuration to be used for this component.
     */
    public constructor(config: BetPopupPanelConfig) {
      super(config);

      this._config = config;
      this._scrollUpButtonName = config.scrollUpButtonName;
      this._scrollDownButtonName = config.scrollDownButtonName;
      this._scrollStepAmount = config.scrollStepAmount;
      this._betLabelName = config.betLabelName;
      this._buttonGridName = config.buttonGridName;
      this._numBetsNeededForBetScrollDisplay =
        config.numBetsNeededForBetScrollDisplay;
      this._numQuickJumpValues = config.numQuickJumpValues;
      this._displayHeight = config.displayHeight;

      this._betLabels = [];
      this._quickJumpValues = [];
    }

    /**
     * Releases resources held by this behavior.
     */
    public destroy(): void {
      super.destroy();
      this._scrollUpButton = undefined;
      this._scrollDownButton = undefined;
      this._betLabels = undefined;
      this._buttonGrid = undefined;
    }

    /**
     * Performs initialization and component linking operations.
     * @param components The dictionary of components to link against.
     * @param behaviors The dictionary of behaviors to link against.
     */
    public initialize(
      components: ComponentDictionary,
      behaviors: BehaviorDictionary
    ): void {
      super.initialize(components, behaviors);
      this._componentDictionary = components;
      this._behaviorDictionary = behaviors;

      // console.log("[betPopupPanel] initialize() called");
      
      // Check values at initialization
      // const initCheck1 = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
      // const initCheck1String = Zen.DataManager.getValue<boolean>( "Client.FeatureBuyMenuActive" );
      // const initCheck2 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
      // const initCheck2String = Zen.DataManager.getValue<boolean>( "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE" );
      // console.log("[betPopupPanel] At initialize - Using enum: FEATURE_BUY_MENU_ACTIVE=", initCheck1, "FEATURE_BUY_CONFIRMATION_ACTIVE=", initCheck2);
      // console.log("[betPopupPanel] At initialize - Using string: Client.FeatureBuyMenuActive=", initCheck1String, "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE=", initCheck2String);

      // Listen for bet updates
      this.subscribe(
        Zen.Slots.BetMessages.BET_UPDATED,
        this.onBetUpdated.bind(this)
      );
      this.subscribe("BET_CHANGED", this.onBetUpdated.bind(this));
      this.subscribe("Proxy:BetMax", this.onBetUpdated.bind(this));
      this.subscribe(
        Zen.Slots.FinancialMessage.BET_CHANGED,
        this.onBetUpdated.bind(this)
      );
      this.subscribeAll(
        [
          Zen.Slots.FinancialMessage.SIDE_BET_CHANGED,
          Zen.Slots.FinancialMessage.SELECTED_PURCHASE_OPTION_CHANGED,
        ],
        this.onSideBetUpdated.bind(this)
      );

      // Listen for scroll up and down messages
      this.subscribe("BET_PANEL_SCROLL_UP", this.onScrollUpClicked.bind(this));
      this.subscribe(
        "BET_PANEL_SCROLL_DOWN",
        this.onScrollDownClicked.bind(this)
      );
      this.subscribe(
        "BET_PANEL_MOVE_LEFT",
        this.onMoveSelectionLeft.bind(this)
      );
      this.subscribe(
        "BET_PANEL_MOVE_RIGHT",
        this.onMoveSelectionRight.bind(this)
      );
      this.subscribe("BET_PANEL_MOVE_UP", this.onMoveSelectionUp.bind(this));
      this.subscribe(
        "BET_PANEL_MOVE_DOWN",
        this.onMoveSelectionDown.bind(this)
      );
      this.subscribe(
        "BET_PANEL_CONFIRM_SELECTION",
        this.onConfirmSelection.bind(this)
      );

      if (this.hasBetLabels) {
        // Listen for bet label clicks
        for (let i = 0; i < this._numQuickJumpValues; i++) {
          this.subscribe(
            this._baseLabelMessageString + i,
            this.onBetLabelClicked.bind(this)
          );
        }
      }
    }

    /**
     * Invoked once after the game object is loaded one frame before the update cycle begins.
     */
    public preupdate(): void {
      super.preupdate();

      // Get refs to nested children
      this._scrollUpButton = this.getObject(
        this._scrollUpButtonName
      ) as UIButton;
      this._scrollDownButton = this.getObject(
        this._scrollDownButtonName
      ) as UIButton;

      if (this.hasBetLabels) {
        // Set up quick bet label positions
        this.setupBets(Zen.DataManager.getValue(Zen.Slots.BetData.BET_VALUES));
      }

      // Find the bet button grid and save a reference to it
      this._buttonGrid = this.getObject(
        this._buttonGridName
      ) as DesktopConsolePanelGridBet;
      this.rebuildButtonGridMetadata();
    }

    /**
     * Called every frame, updating this game object and all of its components. Recursively updates child objects as well.
     * @param delta The delta time since the last update frame in milliseconds.
     */
    public update(delta: number): void {
      super.update(delta);

      // Handle scroll up visibility
      if (this._scrollUpButton) {
        this._scrollUpButton.isVisible =
          this._scrollableContent.scrolledPercentV >= 0.01;
      }

      // Handle scroll down visibility
      if (this._scrollDownButton) {
        this._scrollDownButton.isVisible =
          this._scrollableContent.scrolledPercentV <= 0.99;
      }

      // Give one frame to get the latest size and position of everything and then if the bet has changed, start tweening to that position.
      if (this._betChanged || this._forceScroll) {
        const betSize = DataManager.getValue(Zen.Slots.BetData.BET_SIZE);
        for (let button of this._buttonGrid.buttons) {
          if (button.userData.betSize === betSize) {
            (button as UIToggleButton).select(false);

            // Scroll to a position that places this button at the top of the view
            let buttonPosition = button.transform.position.y;
            buttonPosition = buttonPosition - this._buttonGrid.size.height / 2;
            const contentSize =
              this._buttonGrid.contentExtents.y +
              this._buttonGrid.layoutInformation.padding.bottom;
            const panelScrollAreaSize =
              contentSize - this._buttonGrid.size.height;
            const percentShift = NumberUtilities.clamp(
              buttonPosition / panelScrollAreaSize,
              0.0,
              1.0
            );

            if (
              this._buttonGrid.buttons.length >=
              this._numBetsNeededForBetScrollDisplay
            ) {
              this.animateScrollTo(percentShift);
            }
          } else {
            (button as UIToggleButton).deselect(false);
          }
        }
        this._betChanged = false;
        this._forceScroll = false;
      }
    }

    /**
     * Clones this game object, standing it up with a fresh instance of it using the same configuration.
     * @returns The cloned instance.
     */
    public clone(): BetPopupPanel {
      return new BetPopupPanel(
        this._config as BetPopupPanelConfig
      ) as BetPopupPanel;
    }

    /**
     * Bet has been updated. Updates the selected/deselected states of the buttons.
     * @param msg
     */
    private onBetUpdated(msg: IMessage): boolean {
      this._betChanged = true;
      this.rebuildButtonGridMetadata();
      return true;
    }

    /**
     * Side bet has been updated. Updates the selected/deselected states of the buttons.
     * @param msg
     */
    private onSideBetUpdated(msg: IMessage): boolean {
      this._betChanged = true;

      if (this.hasBetLabels) {
        // Setup bets
        this.setupBets(Zen.DataManager.getValue(Zen.Slots.BetData.BET_VALUES));
      }

      // Update all the labels
      this._buttonGrid.updateButtonLabels();
      this.rebuildButtonGridMetadata();

      return true;
    }

    /**
     * Performs a scroll step.
     * @param direction Numeric value (-1 for up one step, 1 for down one step)
     */
    private stepScroll(direction: number): void {
      let scrollableHeight =
        this._scrollableContent.contentExtents.height -
        this._scrollableContent.size.height;
      let numIndices = scrollableHeight / this._scrollStepAmount;
      let currentIndex = Math.ceil(
        numIndices * this._scrollableContent.scrolledPercentV
      );
      let targetIndex = currentIndex + 1 * direction;
      let value = Math.min(1, targetIndex / numIndices);

      this.animateScrollTo(value);
    }

    /**
     * Animates the scroll progress to the target value.
     * @param progress  Target progress value.
     */
    private animateScrollTo(progress: number): void {
      this._scrollTweenValue = this._scrollableContent.scrolledPercentV;
      Tween.to(this, 0.1, { _scrollTweenValue: progress }).onUpdate(
        this.onTweenUpdate.bind(this)
      );
    }

    /**
     * Creates and positions however many quick bet labels as specified by the _numQuickJumpValues field
     */
    private createQuickBetLabels(): void {
      // Safety precaution
      if (!this.hasBetLabels) {
        return;
      }

      const baseBetLabel = this.getObject(this._betLabelName);

      // Create labels as needed
      for (let i = 0; i < this._numQuickJumpValues; i++) {
        if (this._betLabels[i] !== undefined) {
          continue;
        }
        let label = baseBetLabel.clone() as UILabel;
        label.isVisible = true;
        label.name = `${this._betLabelName}_Quick_Jump_${i}`;
        this.addChild(label);

        this._betLabels.push(label);

        label.initialize(this._componentMap, this._behaviorMap);
        label.load();
        label.preupdate();
      }

      // Stores the first label position.
      let labelYPos = baseBetLabel.transform.position.y;

      // Stores the highest Y coordinate for a label.
      const lastYPos = labelYPos + this._displayHeight;
      const range = lastYPos - labelYPos;
      const labelSpacing = range / (this._numQuickJumpValues - 1);

      // Position all labels
      for (let i = 0; i < this._betLabels.length; i++) {
        let label = this._betLabels[i];

        label.transform.position.y = labelYPos;
        labelYPos += labelSpacing;

        label.action = this._baseLabelMessageString + i;
      }
    }

    /**
     * Sets up the bets, determines the mid bets, and sets the bet labels.
     * @param bets
     */
    private setupBets(bets: Zen.Slots.IBetData[]): void {
      // Safety precaution
      if (!this.hasBetLabels) {
        return;
      }

      if (
        bets.length >= this._numBetsNeededForBetScrollDisplay ||
        bets.length === -1
      ) {
        if (bets.length > 1) {
          this.createQuickBetLabels();

          // Will keep track of the latest interval index that has been assigned. Starts at first index.
          let lastCreatedIntervalIndex = 0;

          // Number of remainder cases will always be one less of the number of Quick Jump values
          let residualCases = this._numQuickJumpValues - 1;

          // Stores the number of elements that will be between each Quick Jump interval.
          let allIntervalElements = bets.length - this._numQuickJumpValues;

          // Stores the average amount of elements between each Quick Jump interval, rounded down.
          let defaultIntervalSize = Math.floor(
            allIntervalElements / residualCases
          );

          let quickJumpIndexes: number[] = [0];

          // Stores the remainder.
          // The remainder also indicates the amount of times the number of elements in an interval are off by one.
          let residualCounter = allIntervalElements % residualCases;

          for (let i = 0; i < residualCases; i++) {
            // If the residual counter is above 0, store the offset to 1 to best evenly distribute each interval.
            // Otherwise, keep the offset as 0.
            const offSet = residualCounter > 0 ? 1 : 0;

            // 1 is used to reach the next quick jump index.
            quickJumpIndexes.push(
              lastCreatedIntervalIndex + defaultIntervalSize + offSet + 1
            );
            lastCreatedIntervalIndex =
              quickJumpIndexes[quickJumpIndexes.length - 1];

            if (residualCounter > 0) {
              residualCounter--;
            }
          }

          this._quickJumpValues = [];
          for (let index of quickJumpIndexes) {
            this._quickJumpValues.push(bets[index].betSize);
          }
        }

        for (let i = 0; i < this._betLabels.length; i++) {
          this._betLabels[i].text = this._quickJumpValues[i];
        }
      } else {
        for (let label of this._betLabels) {
          label.isVisible = true;
        }
      }
    }

    /**
     * Tween: Scroll update.
     */
    private onTweenUpdate(): void {
      this._scrollableContent.setScrollVertical(this._scrollTweenValue, true);
    }

    private onScrollUpClicked(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      this.stepScroll(-1);
      return true;
    }

    private onScrollDownClicked(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      this.stepScroll(1);
      return true;
    }

    private onMoveSelectionLeft(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      return this.handleSelectionChange(-1);
    }

    private onMoveSelectionRight(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      return this.handleSelectionChange(1);
    }

    /*
     * Moves this selection left or right on the bet popup panel by one step.
     * */
    // private onMoveSelectionLeft( msg: IMessage ): boolean {
    //     return this.moveSelectionHorizontally( -1 );
    // }

    // private onMoveSelectionRight( msg: IMessage ): boolean {
    //     return this.moveSelectionHorizontally( 1 );
    // }

    private handleSelectionChange(direction: number): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }

      if (
        !this._buttonGrid ||
        !Utilities.exists(this._buttonGrid.buttons) ||
        this._buttonGrid.buttons.length === 0
      ) {
        return false;
      }

      const buttons = this._buttonGrid.buttons;
      const currentBetSize = DataManager.getValue(Zen.Slots.BetData.BET_SIZE);

      let currentIndex = -1;
      for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].userData.betSize === currentBetSize) {
          currentIndex = i;
          break;
        }
      }

      if (currentIndex === -1) {
        currentIndex = 0;
      }

      const targetIndex = NumberUtilities.clamp(
        currentIndex + direction,
        0,
        buttons.length - 1
      );

      if (targetIndex === currentIndex) {
        return false;
      }

      const targetBetSize = buttons[targetIndex].userData.betSize;

      Zen.Message.postPriority("UPDATE_BET_SIZE_IF_BET_CHANGED", targetBetSize);
      Zen.Message.postPriority("Analytics:BetLastFromMenu");

      return true;
    }

    private onMoveSelectionUp(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      return this.moveSelectionVertically(-1);
    }

    private onMoveSelectionDown(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      return this.moveSelectionVertically(1);
    }

    private moveSelectionHorizontally(direction: number): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }

      if (!this.prepareButtonGridMetadata()) {
        return false;
      }

      const buttons = this._buttonGrid.buttons;
      const columns = this._buttonColumnCount || 1;
      const currentIndex = this.getCurrentSelectionIndex(buttons);
      const currentColumn = this._buttonColumnLookup[currentIndex] || 0;
      const targetColumn = NumberUtilities.clamp(
        currentColumn + direction,
        0,
        columns - 1
      );

      if (targetColumn === currentColumn) {
        return false;
      }

      const currentRow = this.getRowForIndex(currentIndex, columns);
      const targetIndex = this.findIndexForRowColumn(currentRow, targetColumn);

      if (targetIndex === -1 || targetIndex === currentIndex) {
        return false;
      }

      return this.applySelectionIndex(targetIndex, buttons);
    }

    private moveSelectionVertically(direction: number): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }

      if (!this.prepareButtonGridMetadata()) {
        return false;
      }

      const buttons = this._buttonGrid.buttons;
      const columns = this._buttonColumnCount || 1;
      const totalRows = Math.ceil(buttons.length / columns);

      const currentIndex = this.getCurrentSelectionIndex(buttons);
      const currentRow = this.getRowForIndex(currentIndex, columns);
      const currentColumn = this._buttonColumnLookup[currentIndex] || 0;

      let targetRow = currentRow + direction;
      targetRow = NumberUtilities.clamp(targetRow, 0, totalRows - 1);

      if (targetRow === currentRow) {
        return false;
      }

      let targetIndex = this.findIndexForRowColumn(targetRow, currentColumn);

      if (targetIndex === -1) {
        targetIndex = this.findIndexForRowColumn(targetRow);
      }

      if (targetIndex === -1 || targetIndex === currentIndex) {
        return false;
      }

      return this.applySelectionIndex(targetIndex, buttons);
    }

    private applySelectionIndex(
      targetIndex: number,
      buttons: UIButton[]
    ): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }

      if (targetIndex < 0 || targetIndex >= buttons.length) {
        return false;
      }

      const targetBetSize = buttons[targetIndex].userData.betSize;

      Zen.Message.postPriority("UPDATE_BET_SIZE_IF_BET_CHANGED", targetBetSize);
      Zen.Message.postPriority("Analytics:BetLastFromMenu");

      this._forceScroll = true;

      return true;
    }

    private getCurrentSelectionIndex(buttons: UIButton[]): number {
      const currentBetSize = DataManager.getValue(Zen.Slots.BetData.BET_SIZE);

      for (let i = 0; i < buttons.length; i++) {
        if (buttons[i].userData.betSize === currentBetSize) {
          return i;
        }
      }

      return 0;
    }

    private prepareButtonGridMetadata(): boolean {
      if (
        !this._buttonGrid ||
        !Utilities.exists(this._buttonGrid.buttons) ||
        this._buttonGrid.buttons.length === 0
      ) {
        return false;
      }

      if (
        !Utilities.exists(this._buttonColumnLookup) ||
        this._buttonColumnLookup.length !== this._buttonGrid.buttons.length
      ) {
        this.rebuildButtonGridMetadata();
      }

      return (
        Utilities.exists(this._buttonColumnLookup) &&
        this._buttonColumnLookup.length === this._buttonGrid.buttons.length
      );
    }

    private rebuildButtonGridMetadata(): void {
      this._buttonColumnLookup = undefined;
      this._buttonColumnCount = undefined;

      if (
        !this._buttonGrid ||
        !Utilities.exists(this._buttonGrid.buttons) ||
        this._buttonGrid.buttons.length === 0
      ) {
        return;
      }

      const buttons = this._buttonGrid.buttons;
      const rawColumns: number[] = [];
      const columnCenters: number[] = [];
      const tolerance = 5;

      for (let button of buttons) {
        rawColumns.push(Math.round(button?.transform?.position?.x || 0));
      }

      for (let xPos of rawColumns) {
        let found = false;
        for (let center of columnCenters) {
          if (Math.abs(center - xPos) <= tolerance) {
            found = true;
            break;
          }
        }
        if (!found) {
          columnCenters.push(xPos);
        }
      }

      if (columnCenters.length === 0) {
        columnCenters.push(0);
      }

      columnCenters.sort((a, b) => a - b);

      this._buttonColumnCount = columnCenters.length;
      this._buttonColumnLookup = rawColumns.map((xPos) => {
        let closestIndex = 0;
        let smallestDiff = Number.MAX_VALUE;
        for (let i = 0; i < columnCenters.length; i++) {
          const diff = Math.abs(columnCenters[i] - xPos);
          if (diff < smallestDiff) {
            smallestDiff = diff;
            closestIndex = i;
          }
        }
        return closestIndex;
      });
    }

    private getRowForIndex(index: number, columns: number): number {
      return Math.floor(index / Math.max(columns, 1));
    }

    private findIndexForRowColumn(row: number, column?: number): number {
      if (
        !Utilities.exists(this._buttonGrid) ||
        !Utilities.exists(this._buttonColumnLookup)
      ) {
        return -1;
      }

      const buttons = this._buttonGrid.buttons;
      const columns = this._buttonColumnCount || 1;

      for (let i = 0; i < buttons.length; i++) {
        if (this.getRowForIndex(i, columns) !== row) {
          continue;
        }

        if (column === undefined || this._buttonColumnLookup[i] === column) {
          return i;
        }
      }

      return -1;
    }

    private onConfirmSelection(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }

      const currentBetSize = DataManager.getValue<number>(
        Zen.Slots.BetData.BET_SIZE
      );

      if (Utilities.exists(currentBetSize)) {
        Zen.Message.postPriority(
          "UPDATE_BET_SIZE_IF_BET_CHANGED",
          currentBetSize
        );
      }

      Zen.Message.postPriority("HIDE_CONSOLE_MENU");
      
      // Trigger spin after confirming bet selection
      // Check if game is playable and not spinning before triggering spin
      const gamePlayable = DataManager.getValue<boolean>(Zen.Slots.GameData.GAME_PLAYABLE);
      const isSpinning = DataManager.getValue<boolean>(Zen.Slots.GameData.IS_SPINNING);
      
      if (gamePlayable && !isSpinning) {
        Zen.Message.postPriority(Zen.Console.SpinButtonMessages.TAP_TO_SPIN);
      }

      return true;
    }

    /**
     * Clicked on quick jump bet value.
     * @param msg
     */
    private onBetLabelClicked(msg: IMessage): boolean {
      if (this.shouldBlockBetPanelInput()) {
        return false;
      }
      this._forceScroll = true;

      // Extracts solely the index representation of the message string.
      let index = Number(msg.code.replace(this._baseLabelMessageString, ""));

      // If you click on a max bet label, post the Proxy:BetMax message.
      if (index === this._quickJumpValues.length - 1) {
        Zen.Message.postPriority("Proxy:BetMax");
      }

      Zen.Message.postPriority(
        "UPDATE_BET_SIZE_IF_BET_CHANGED",
        this._quickJumpValues[index]
      );
      return true;
    }

    private shouldBlockBetPanelInput(): boolean {
      // If bet panel is open (user explicitly opened it), allow input even if feature buy menu is active
      // This allows arrow key navigation to work when user opens bet panel on top of feature buy menu
      const activePanel = Zen.DataManager.getValue<string>( Zen.Console.ConsoleOptions.ACTIVE_PANEL );
      if ( activePanel === "bet" ) {
        // Bet panel is open - allow input regardless of feature buy menu state
        return false;
      }
      
      // If bet panel is NOT open, block input when feature buy menu is active
      // This prevents bet panel from opening via arrow keys when feature buy menu is active
      return this.isFeatureBuyMenuActive();
    }

    private isFeatureBuyMenuActive(): boolean {
      // console.log("[betPopupPanel] isFeatureBuyMenuActive() called");
      
      // Try getting values using different methods to see which works
      const value1 = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
      const value1String = Zen.DataManager.getValue<boolean>( "Client.FeatureBuyMenuActive" );
      const value2 = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
      const value2String = Zen.DataManager.getValue<boolean>( "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE" );
      
      // console.log("[betPopupPanel] Using enum - FEATURE_BUY_MENU_ACTIVE=", value1, "FEATURE_BUY_CONFIRMATION_ACTIVE=", value2);
      // console.log("[betPopupPanel] Using string - Client.FeatureBuyMenuActive=", value1String, "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE=", value2String);
      
      let featureBuyMenuActive = value1 !== undefined ? value1 : value1String;
      let featureBuyConfirmationActive = value2 !== undefined ? value2 : value2String;

      // console.log("[betPopupPanel] Final values - featureBuyMenuActive=", featureBuyMenuActive, "featureBuyConfirmationActive=", featureBuyConfirmationActive);

      if (featureBuyMenuActive === undefined) {
        featureBuyMenuActive = false;
        Zen.DataManager.setValue(
          Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE,
          false
        );
      }

      if (featureBuyConfirmationActive === undefined) {
        featureBuyConfirmationActive = false;
        Zen.DataManager.setValue(
          Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE,
          false
        );
      }

      return (
        featureBuyMenuActive === true || featureBuyConfirmationActive === true
      );
    }

    private get hasBetLabels(): boolean {
      return Zen.DeviceCapabilities.deviceType === DeviceType.DESKTOP;
    }
  }
}
