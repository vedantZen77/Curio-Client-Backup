module Game {
  /**
   * Utility functions tailored specifically for this game implementation.
   */
  export class GameUtilities {
    /**
     * Tries to activate spin button and console controls if all required conditions are met:
     *      - Bet must be valid
     *      - No active free game or free game must not be ending
     *      - Autoplay should not be in progress
     * @returns True if controls were successfully enabled.
     */
    public static attemptToEnableConsole(): boolean {
      // Check if autoplay is currently active
      const autoPlayActive: boolean = Zen.DataManager.getValue<boolean>(
        Zen.Slots.AutoPlayData.IS_ACTIVE
      );

      // Get the current game state
      const gameState: GameStates = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.GAME_STATE
      ) as GameStates;

      // Retrieve the list of game states where console controls can be enabled
      const consoleEnableStates: GameStates[] = Zen.DataManager.getValue(
        Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES
      );

      // Get the current offer details for free games
      const currentFreeGameOffer =
        Zen.Slots.FreeGamesUtilities.getCurrentOffer();

      // Ensure autoplay is inactive and current state allows enabling console
      if (!autoPlayActive && consoleEnableStates.indexOf(gameState) !== -1) {
        // Confirm either no free game is running or it's not the final round
        if (!currentFreeGameOffer || currentFreeGameOffer.gamesRemaining > 0) {
          // Ensure that the currently selected bet is still valid
          if (
            Zen.DataManager.getValue<boolean>(Zen.Slots.BetData.IS_BET_VALID)
          ) {
            // Notify spin button that it can now accept player input
            Zen.Message.postPriority(
              Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
              { newState: Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN }
            );

            // Enable the rest of the console UI controls
            Zen.Message.postPriority(
              Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS
            );

            return true;
          }
        }
      }

      // If any of the above checks fail, do not enable console
      return false;
    }

    /**
     * Retrieves the symbol list from the main visible area using the spin result.
     * @param state (Optional) Specifies whether to fetch the initial or final state of the bonus reel.
     */
    public static getMainReelSymbols(
      state: "initialState" | "endState" = "endState"
    ): string[] {
      // Get the full spin result object
      const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      // If requesting the initial state and cascades exist, return the initial state from first cascade
      if (state === "initialState" && spinResult.cascades !== undefined) {
        return spinResult.cascades[0].startState;
      }

      // Otherwise, return the final state of the main reel
      return spinResult.reelState.symbolList;
    }

    /**
     * Computes the starting index where bonus reel symbols begin within the full symbol list.
     * Used to translate positions into matrix space.
     */
    public static getBonusMatrixStartIndex(): number {
      // Get dimensions of the main symbol matrix
      const mainMatrix = Zen.Slots.SymbolMatrix.getInstance(
        GameDataContainer.SYMBOL_MATRIX_NAME
      );

      // Calculate the index based on the matrix area plus 1 offset
      return mainMatrix.size.x * mainMatrix.size.y + 1;
    }

    /**
     * Extracts four symbols representing the bonus reel from the current spin result.
     * @param state (Optional) Determines whether to pull the initial or final state symbols.
     */
    public static getBonusMatrixSymbols(
      state: "initialState" | "endState" = "endState"
    ): string[] {
      // Get the bonus symbol matrix for x-dimension reference
      const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance(
        GameDataContainer.BONUS_SYMBOL_MATRIX_NAME
      );

      // Fetch the full symbol list for the given state
      const symbolList = GameUtilities.getMainReelSymbols(state);

      // Determine where the bonus symbols begin in the list
      const startIndex = GameUtilities.getBonusMatrixStartIndex();

      // Return a sublist representing bonus symbols only
      return symbolList.slice(startIndex, startIndex + bonusMatrix.size.x);
    }

    /**
     * Finds and returns the indices of scatter symbols located in the bonus reel.
     * @param symbolList (Optional) Uses the provided list or falls back to current matrix symbols.
     */
    public static getBonusMatrixScatterSymbolPositions(
      symbolList?: string[]
    ): number[] {
      const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance(
        GameDataContainer.BONUS_SYMBOL_MATRIX_NAME
      );
      let bonusReelSymbols: string[];

      // If no symbol list provided, pull symbols from bonus matrix itself
      if (symbolList === undefined) {
        bonusReelSymbols = bonusMatrix
          .getCells()
          .map((cell) => cell.getSymbol().symbolName);
      } else {
        const startIndex = GameUtilities.getBonusMatrixStartIndex();
        bonusReelSymbols = symbolList.slice(
          startIndex,
          startIndex + bonusMatrix.size.x
        );
      }

      const indexList: number[] = [];

      // Loop through symbols and check if they match any known feature symbols
      for (let i = 0; i < bonusReelSymbols.length; ++i) {
        if (
          Zen.ArrayUtilities.contains(
            GameDataContainer.FEATURE_SYMBOL_NAMES,
            bonusReelSymbols[i]
          )
        ) {
          indexList.push(i);
        }
      }

      return indexList;
    }

    /**
     * Generates a partial spin result focusing only on the bonus reel for anticipation logic.
     */
    public static getBonusMatrixSpinResult(): Zen.Slots.ISpinResult {
      const fullSpinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      const bonusGroupSymbolList: string[] =
        GameUtilities.getBonusMatrixSymbols("initialState");
      const startIndex = GameUtilities.getBonusMatrixStartIndex();

      let cascades: Zen.Slots.ICascadeResult[];

      // If cascades exist, iterate through and isolate bonus matrix-specific data
      if (fullSpinResult.cascades) {
        cascades = [];
        const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance(
          GameDataContainer.BONUS_SYMBOL_MATRIX_NAME
        );

        for (const cascade of fullSpinResult.cascades) {
          // Extract only the bonus portion of start state
          let startState: string[] = [];
          for (
            let index = startIndex;
            index <= startIndex + bonusMatrix.size.x;
            index++
          ) {
            startState.push(cascade.startState[index]);
          }

          // Filter cascade positions for bonus-only data
          let cascadePositions: Zen.NumericDictionary<number> = {};
          for (const key in cascade.cascadePositions) {
            if (!cascade.cascadePositions.hasOwnProperty(key)) continue;
            const numericKey = parseInt(key, 10);
            if (numericKey >= startIndex) {
              cascadePositions[key] = cascade.cascadePositions[key];
            }
          }

          // Extract end state of bonus matrix portion
          let endState: string[] = [];
          for (
            let index = startIndex;
            index <= startIndex + bonusMatrix.size.x;
            index++
          ) {
            endState.push(cascade.endState[index]);
          }

          // Extract symbols added to bonus portion
          let addedSymbols: Zen.NumericDictionary<string> = {};
          for (const key in cascade.addedSymbols) {
            if (!cascade.cascadePositions.hasOwnProperty(key)) continue;
            const numericKey = parseInt(key, 10);
            if (numericKey >= startIndex) {
              addedSymbols[key] = cascade.addedSymbols[key];
            }
          }

          // Filter explode positions for bonus portion only
          let explodePositions: number[] = [];
          for (const explodeIndex of cascade.explodePositions) {
            if (explodeIndex >= startIndex) {
              explodePositions.push(explodeIndex);
            }
          }

          // Construct and push filtered cascade result
          cascades.push({
            id: cascade.id,
            isFeatureTrigger: cascade.isFeatureTrigger,
            explodePositions,
            startState,
            endState,
            addedSymbols,
            cascadePositions,
          });
        }
      }

      // Construct partial spin result using filtered data
      const reelState: Zen.Slots.IReelState = {
        reelStops: null,
        symbolList: bonusGroupSymbolList,
      };

      return {
        reelState,
        cascades,
        winAmount: 0,
        totalWinAmount: 0,
      };
    }

    /**
     * Adjusts a win context so it exclusively reflects the bonus matrix.
     * Re-indexes symbol positions to match the bonus matrix layout.
     * @param winContext Original win context to modify.
     */
    public static convertWinContextToBonusMatrixWinContext(
      winContext: WinSequenceContext
    ): WinSequenceContext {
      const bonusMatrixWinContext = winContext.clone();
      const bonusMatrixStartIndex = GameUtilities.getBonusMatrixStartIndex();

      // Point to the bonus symbol matrix instead of the main one
      bonusMatrixWinContext.symbolMatrix =
        GameDataContainer.BONUS_SYMBOL_MATRIX_NAME;

      // Loop through all win sequences
      for (const sequence of bonusMatrixWinContext.winSequences) {
        for (let i = sequence.positions.length - 1; i >= 0; --i) {
          if (sequence.positions[i] >= bonusMatrixStartIndex) {
            // Shift position to be relative to the bonus matrix index
            sequence.positions[i] -= bonusMatrixStartIndex;
          } else {
            // Remove symbols that don't belong to the bonus matrix
            sequence.positions.splice(i, 1);
            sequence.symbols.splice(i, 1);
          }
        }
      }

      return bonusMatrixWinContext;
    }

    /**
     * Calculates the total win amount achieved from cascade sequences only.
     */
    public static getCascadesWinAmount(): number {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );
      let winAmount = 0;

      // Accumulate total win amount from each cascade
      for (const cascade of spinResult.cascades ?? []) {
        winAmount += cascade.totalWinAmount;
      }

      return winAmount;
    }

    /**
     * Retrieves the total win value based on the given game state.
     * @param gameState The specific game state to evaluate win amount for.
     */
    public static getSpinWinAmount(gameState: GameStates): number {
      const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue(
        Zen.Slots.SlotData.SPIN_RESULT
      );

      // If in base game, return total directly from result
      if (gameState === GameStates.BONUS_COMPLETE_BASE_GAME) {
        return spinResult.totalWinAmount;
      } else {
        // Otherwise, combine cascade and bonus winnings only for this spin
        const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue(
          Zen.Slots.BonusGameData.CURRENT_GAME
        );
        // console.log("Inside GameUtilities getSpinWinAmount bonusGame - ", bonusGame);
        return (
          (bonusGame?.winAmount ?? 0) + GameUtilities.getCascadesWinAmount()
        );
      }
    }

    /**
     * Returns TRUE if the feature buy purchase option is allowed by the environment.
     */
    public static isFeatureBuyAvailable(): boolean {
      return Zen.DataManager.getValue<boolean>(
        General.Data.IS_FEATURE_BUY_ALLOWED
      );
    }

    /**
     * Returns the total Feature Buy cost multiplier
     * @param index Feature Buy index
     * @returns Feature Buy cost multiplier value
     */
    public static getFeatureBuyMultiplier(index: number): number {
      if (index === undefined || index === null || index >= 2) {
        return undefined;
      }
      const purchaseOptionCollection =
        Zen.DataManager.getValue<Zen.Slots.IPurchaseOptionCollection>(
          Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION
        );

      if (!Zen.Utilities.exists(purchaseOptionCollection)) {
        return undefined;
      }

      // Fixed: Find option by ID instead of array index
      const purchaseOption = this.findPurchaseOptionById(purchaseOptionCollection, index);

      if (!Zen.Utilities.exists(purchaseOption)) {
        return undefined;
      }

      // Return just the multiplier (cost calculation will be done elsewhere)
      return purchaseOption.multiplier;
    }

    /**
     * Returns the total Feature Buy cost at a specified index
     * @param index Feature Buy index
     * @returns total cost of Feature Buy option
     */
    public static getFeatureBuyCost(index: number): number {
      const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>(
        Zen.Slots.BetData.CURRENT_BET
      );
      const multiplier = this.getFeatureBuyMultiplier(index);
      if (!Zen.Utilities.exists(multiplier)) {
        return undefined;
      }
      // Cost = multiplier * current bet amount
      const purchaseCost = multiplier * currentBet.betSize;
      // const purchaseCost = multiplier * (currentBet as any).naturalBetSize;
      // console.log("[DEBUG] Feature Buy Cost:", purchaseCost);
      // console.log("[DEBUG] Feature Buy Multiplier:", multiplier);
      // console.log("[DEBUG] Feature Buy Current Bet:", currentBet);

      return purchaseCost;
    }

    /**
     * Orders the symbol elements in the matrix according to symbol sorting logic.
     */
    public static sortSymbols(): void {
      const matrix = Zen.Slots.SymbolMatrix.getInstance(
        GameDataContainer.SYMBOL_MATRIX_NAME
      );

      // Extract symbols from matrix cells
      const symbols = matrix.getCells().map((cell) => cell.getSymbol());

      // Sort using external sorter logic
      symbols.sort(SymbolSorter.sort);

      // Reassign sorted symbols to the matrix
      for (let i = 0; i < symbols.length; ++i) {
        matrix.setChildIndex(symbols[i], i);
      }
    }

    /**
     * Find purchase option by ID
     */
    private static findPurchaseOptionById(purchaseOptions: Zen.Slots.IPurchaseOptionCollection, id: number): Zen.Slots.IPurchaseOption {
      if (!purchaseOptions || !purchaseOptions.options) {
        return undefined;
      }

      for (const optionKey in purchaseOptions.options) {
        if (!purchaseOptions.options.hasOwnProperty(optionKey)) {
          continue;
        }
        const option = purchaseOptions.options[optionKey];
        if (option.id === id) {
          return option;
        }
      }
      return undefined;
    }
  }
}
