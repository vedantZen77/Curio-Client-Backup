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
     * Resolves the set of transition operations that should be fired when refreshing into free spins.
     * Always returns the base refresh operation, and conditionally appends a tier-specific refresh
     * when the current game state indicates Super or Max free spins.
     */
    public static resolveFreeSpinRefreshOperations(
      gameState?: string
    ): Transition.Operations[] {
      const resolvedState =
        (gameState ??
          (Zen.DataManager.getValue<string>(
            Zen.Slots.GameServiceData.GAME_STATE
          ) as string)) ?? GameStates.FREE_SPINS;
          // console.log("Inside GameUtilities resolveFreeSpinRefreshOperations resolvedState - ", resolvedState);

      const operations: Transition.Operations[] = [
        Transition.Operations.DO_REFRESH_TO_FREE_SPINS,
      ];
      // console.log("Inside GameUtilities resolveFreeSpinRefreshOperations operations - ", operations);

      const tierSpecificOperation =
        GameUtilities.resolveTieredFreeSpinRefreshOperation(resolvedState);
        // console.log("Inside GameUtilities resolveFreeSpinRefreshOperations tierSpecificOperation - ", tierSpecificOperation);

      if (tierSpecificOperation !== undefined) {
        operations.push(tierSpecificOperation);
      }

      return operations;
    }

    private static resolveTieredFreeSpinRefreshOperation(
      gameState: string
    ): Transition.Operations | undefined {
      switch (gameState) {
        case GameStates.SUPER_FREE_SPINS:
        case GameStates.SUPER_FREE_SPINS_STARTED:
        case GameStates.SUPER_FREE_SPINS_COMPLETE:
          return Transition.Operations.DO_REFRESH_TO_SUPER_FREE_SPINS;
        case GameStates.MAX_FREE_SPINS:
        case GameStates.MAX_FREE_SPINS_STARTED:
        case GameStates.MAX_FREE_SPINS_COMPLETE:
          return Transition.Operations.DO_REFRESH_TO_MAX_FREE_SPINS;
        default:
          return undefined;
      }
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
      return []
    }

    /**
     * Finds and returns the indices of scatter symbols located in the bonus reel.
     * @param symbolList (Optional) Uses the provided list or falls back to current matrix symbols.
     */
    public static getBonusMatrixScatterSymbolPositions(
      symbolList?: string[]
    ): number[] {
      

      return [];
    }

    /**
     * Generates a partial spin result focusing only on the bonus reel for anticipation logic.
     */
  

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

      // Extract symbols from matrix cells and filter out null/undefined symbols
      const allSymbols = matrix.getCells()
        .map((cell) => cell.getSymbol())
        .filter((symbol) => Zen.Utilities.exists(symbol));

      // Group symbols by their parent container
      // This ensures we only set indices for symbols that belong to the matrix or its containers
      const symbolsByParent: Zen.Dictionary<Zen.Slots.IDisplaySymbol[]> = {};
      for (const symbol of allSymbols) {
        const parent = symbol.getParent();
        if (!Zen.Utilities.exists(parent)) {
          continue;
        }
        // Check if parent is the matrix itself or one of its symbol containers
        // The setChildIndex method will validate this, but we group by parent to avoid errors
        const parentKey = parent === matrix ? "__matrix__" : parent.name;
        if (!symbolsByParent[parentKey]) {
          symbolsByParent[parentKey] = [];
        }
        symbolsByParent[parentKey].push(symbol);
      }

      // Sort and set indices for symbols in each parent container
      // Only process containers that belong to the matrix (matrix itself or its symbol containers)
      for (const parentKey of Object.keys(symbolsByParent)) {
        const symbols = symbolsByParent[parentKey];
        
        // Sort symbols within this parent container
        symbols.sort(SymbolSorter.sort);
        
        // Set indices for symbols in this parent container
        // Wrap in try-catch to handle cases where symbols have been moved to other containers
        for (let i = 0; i < symbols.length; ++i) {
          try {
            matrix.setChildIndex(symbols[i], i);
          } catch (error) {
            // Skip symbols that can't be reindexed (e.g., moved to containers outside the matrix)
            // The setChildIndex method should handle validation, but catch any lower-level errors
            zenDiagnostics.warn("Failed to set child index for symbol: " + symbols[i].name + " at index " + i);
          }
        }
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
