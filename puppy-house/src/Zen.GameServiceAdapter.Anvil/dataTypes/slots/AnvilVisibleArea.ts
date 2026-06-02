module Zen.GameServiceAdapter {
  /**
   * Defines a "vis", or visible area, as returned by Anvil.
   * Handles the parsing and processing of visible area data from Anvil packets,
   * including reel positions, symbols, and win sequences.
   */
  export class AnvilVisibleArea extends ASFVisibleArea {
    /**
     * (Optional) The ID of the visible area
     */
    public id: string;

    /**
     * The reel set
     */
    public reelSet: string;

    /**
     * In cascading reel, this is the index of the cascade during win sequences
     */
    public cascadeIndex: number;

    /**
     * Subset of reel results
     */
    public reelVisResults: AnvilVisibleArea[];

    /**
     * The collection of win sequences
     */
    public wins: AnvilWinSequenceCollection;

    /**
     * Parse a vis area's packet data.
     * @param config The ASF configuration.
     * @param packetData The vis data from the packet.
     * @param bet The current bet information.
     * @param resultIndex The result index to use.
     * @param stage The current game stage.
     */
    public parse(
      config: AnvilConfiguration,
      packetData: any,
      bet?: ASFBet,
      resultIndex?: number,
      stage?: string
    ): void {
      if (!packetData) {
        return;
      }

      const newUser = !Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameServiceData.HAS_PLAYED_BEFORE
      );
      const isRefresh = Zen.DataManager.getValue<boolean>(
        Zen.Slots.GameData.IS_REFRESH
      );

      packetData = ArrayUtilities.wrapAsArray(packetData);
      if (packetData.length === 0) {
        return;
      }

      this.initializeReelResults();
      let reelStops: number[];

      for (let i = 0; i < packetData.length; i++) {
        const reel = packetData[i];
        const visResult = this.createVisibleAreaResult(reel, i);

        this.processReelAttributes(config, reel, visResult);
        this.processSymbols(config, reel, visResult);
        this.processDimensions(reel, visResult);
        this.processReelPositions(config, reel, visResult, reelStops);

        this.reelVisResults.push(visResult);
        this.processWinSequences(config, reel, visResult, bet, stage);
        this.applyNewUserOverrides(config, newUser, isRefresh, visResult);
      }

      this.setFinalResult(resultIndex);
    }

    /**
     * Initializes the reel results array.
     */
    private initializeReelResults(): void {
      this.reelVisResults = [];
    }

    /**
     * Creates a new visible area result for a reel.
     * @param reel The reel data.
     * @param index The index of the reel.
     * @returns A new AnvilVisibleArea instance.
     */
    private createVisibleAreaResult(
      reel: any,
      index: number
    ): AnvilVisibleArea {
      const visResult = new AnvilVisibleArea();
      visResult.id = this.id + ":" + String(index);
      visResult.cascadeIndex = index;
      return visResult;
    }

    /**
     * Processes reel attributes including display and seed information.
     * @param config The ASF configuration.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     */
    private processReelAttributes(
      config: AnvilConfiguration,
      reel: any,
      visResult: AnvilVisibleArea
    ): void {
      if (Utilities.exists(reel.attributes.display)) {
        visResult.reelSet = String(reel.attributes.display);
      }

      // Sometimes recode uses "virtual" reelSets, which are figured out for the first bonus spin, but entering the
      // bonus, we need to provide default reelSets that do actually exist.
      const reels = DataManager.getValue<Zen.Dictionary<string[]>>(
        Zen.Slots.SlotData.REELS,
        visResult.reelSet
      );
      if (!Zen.Utilities.exists(reels)) {
        visResult.reelSet =
          config.defaultReelSetIfSpecifiedDoesNotExist.getValue();
      }

      this.processSeedForLinesGame(config, reel, visResult);
    }

    /**
     * Processes seed information for lines games.
     * @param config The ASF configuration.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     */
    private processSeedForLinesGame(
      config: AnvilConfiguration,
      reel: any,
      visResult: AnvilVisibleArea
    ): void {
      if (
        config.gameType !== ASFGameType.LINES ||
        !Utilities.exists(reel.attributes.seed)
      ) {
        return;
      }

      // validate that the seed passed in is either a string (which will parse to NaN) or is "-1"
      const seedTest = Number(reel.attributes.seed);
      Zen.assert(
        seedTest === -1 || isNaN(seedTest),
        `AnvilVisibleArea: Unexpected seed encountered: "${reel.attributes.seed}"`
      );

      // only parse the seed if it did not come through as -1
      if (seedTest !== -1) {
        // reelStops come as a '|' delimited list of stopIndex,visibleStops
        // ex) seed: "0,3|0,3|0,3|0,3|0,3"
        // we are only interested in the stopIndexes here
        const seedString = String(reel.attributes.seed);
        visResult.reelPositions = seedString
          .split("|")
          .map((stopInfo) => parseInt(stopInfo.split(",")[0], 10));
      }
    }

    /**
     * Processes symbol data from the reel.
     * @param config The ASF configuration.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     */
    private processSymbols(
      config: AnvilConfiguration,
      reel: any,
      visResult: AnvilVisibleArea
    ): void {
      if (!Utilities.exists(reel.attributes.symbols)) {
        return;
      }

      const symbols = StringUtilities.numberArray(reel.attributes.symbols, true);
      visResult.symbols = [];

      // Pad the array with undefined (48 positions for 6 reels × 8 rows)
      for (let i = 0; i < 48; i++) {
        visResult.symbols.push(undefined);
      }

      // Map symbols using topLeftPositionMap (expects original order 0-47)
      for (let index = 0; index < symbols.length; index++) {
        const mappedPosition = config.mapTopLeftPosition(index);
        if (symbols[index] === -1) {
          visResult.symbols[mappedPosition] = null;
        } else {
          visResult.symbols[mappedPosition] = config.symbols[symbols[index]];
        }
      }

    }

    /**
     * Reorganizes the mapped symbols array to integrate bonus reel symbols at the end of each reel.
     * This happens AFTER topLeftPositionMap mapping.
     *
     * After mapping, visResult.symbols has (indexed by display position):
     * - Positions 0-6: Reel 1 (bottom to top)
     * - Positions 7-13: Reel 2 (bottom to top)
     * - Positions 14-20: Reel 3 (bottom to top)
     * - Positions 21-27: Reel 4 (bottom to top)
     * - Positions 28-34: Reel 5 (bottom to top)
     * - Positions 35-41: Reel 6 (bottom to top)
     * - Positions 42-47: Bonus reel symbols
     *
     * We reorganize to create a flat symbolList with bonus symbols at the end of each reel:
     * - Reel 1: [0,1,2,3,4,5,6,42] (symbols from positions 0-6 + 42)
     * - Reel 2: [7,8,9,10,11,12,13,43] (symbols from positions 7-13 + 43)
     * - etc.
     *
     * This creates a 48-element flat array that becomes the symbolList.
     *
     * @param config The ASF configuration.
     * @param visResult The visible area result to update.
     */
    private reorganizeSymbolsWithBonusReels(
      config: AnvilConfiguration,
      visResult: AnvilVisibleArea
    ): void {
      const maxwaysConfig = config.featureInfo?.maxwaysInfo;
      if (!maxwaysConfig?.bonusReels || maxwaysConfig.bonusReels.length === 0) {
        return;
      }

      const bonusReel = maxwaysConfig.bonusReels[0];
      const numColumns = maxwaysConfig.mainVisSize.x; // 6 reels
      const rowsPerReel = 7; // 7 positions per reel before bonus

      // console.log("[AnvilVisibleArea] Before reorganization (length " + visResult.symbols.length + "):", visResult.symbols.slice(0, 48));

      // Create new array with bonus symbols inserted at the end of each reel
      const reorganized: any[] = [];

      // For each reel, copy its 7 symbols then insert its bonus symbol
      for (let col = 0; col < numColumns; col++) {
        const reelStartPosition = col * rowsPerReel; // 0, 7, 14, 21, 28, 35
        const bonusPosition = bonusReel.startIndex + col; // 42, 43, 44, 45, 46, 47

        // Copy the reel's original 7 symbols (positions 0-6, 7-13, etc.)
        for (let row = 0; row < rowsPerReel; row++) {
          const position = reelStartPosition + row;
          if (position < visResult.symbols.length) {
            reorganized.push(visResult.symbols[position]);
          } else {
            reorganized.push(null);
          }
        }

        // Insert the bonus symbol at the end of this reel (as the 8th position)
        if (bonusPosition < visResult.symbols.length) {
          reorganized.push(visResult.symbols[bonusPosition]);
        } else {
          reorganized.push(null);
        }
      }

      // Ensure we have exactly 48 elements (6 reels × 8 positions)
      while (reorganized.length < 48) {
        reorganized.push(null);
      }
      if (reorganized.length > 48) {
        reorganized.length = 48;
      }

      // Update visResult.symbols with the reorganized array
      visResult.symbols = reorganized;

      // console.log("[AnvilVisibleArea] After reorganization (length " + reorganized.length + "):", reorganized);
      // console.log("[AnvilVisibleArea] SymbolList will be:", reorganized);
    }

    /**
     * Processes dimension information from the reel.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     */
    private processDimensions(reel: any, visResult: AnvilVisibleArea): void {
      if (
        Utilities.exists(reel.attributes.width) &&
        Utilities.exists(reel.attributes.height)
      ) {
        visResult.columnCount = parseInt(reel.attributes.width, 10);
        visResult.rowCount = parseInt(reel.attributes.height, 10);
        // Ensure rowCount is at least 8 if height attribute says 8
        if (parseInt(reel.attributes.height, 10) === 8) {
          visResult.rowCount = 8;
        }
      } else if (
        visResult.reelPositions !== undefined &&
        visResult.symbols !== undefined
      ) {
        visResult.columnCount = visResult.reelPositions.length;
        // Calculate rows ensuring we account for all symbols
        const calculatedRows = visResult.symbols.length / visResult.columnCount;
        // If we have 48 symbols and 6 columns, that's 8 rows
        visResult.rowCount = Math.ceil(calculatedRows);
        // Ensure minimum of 8 rows if symbols suggest it
        if (visResult.symbols.length >= 48 && visResult.columnCount === 6) {
          visResult.rowCount = 8;
        }
      }
      visResult.areaSize = visResult.columnCount * visResult.rowCount;
    }

    /**
     * Processes reel positions, deriving them if necessary.
     * @param config The ASF configuration.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     * @param reelStops The reel stops array.
     */
    private processReelPositions(
      config: AnvilConfiguration,
      reel: any,
      visResult: AnvilVisibleArea,
      reelStops: number[]
    ): void {
      if (
        !Utilities.exists(visResult.reelPositions) ||
        visResult.reelPositions.length === 0
      ) {
        if (reelStops === undefined && config.deriveReelStopsIfNotProvided) {
          reelStops = this.deriveReelStops(config, visResult);
        }
        visResult.reelPositions = reelStops ?? [];
      }
    }

    /**
     * Processes win sequences for the visible area.
     * @param config The ASF configuration.
     * @param reel The reel data.
     * @param visResult The visible area result to update.
     * @param bet The current bet.
     * @param stage The current game stage.
     */
    private processWinSequences(
      config: AnvilConfiguration,
      reel: any,
      visResult: AnvilVisibleArea,
      bet: ASFBet,
      stage: string
    ): void {
      if (reel.Win) {
        visResult.wins = new AnvilWinSequenceCollection();
        visResult.wins.parse(
          config,
          visResult,
          bet,
          false,
          reel.Win,
          this,
          stage
        );
      }
    }

    /**
     * Applies new user overrides if applicable.
     * @param config The ASF configuration.
     * @param newUser Whether this is a new user.
     * @param isRefresh Whether this is a refresh.
     * @param visResult The visible area result to update.
     */
    private applyNewUserOverrides(
      config: AnvilConfiguration,
      newUser: boolean,
      isRefresh: boolean,
      visResult: AnvilVisibleArea
    ): void {
      // If newUser overrides exist - just overwrite the properties with the overrides
      if (newUser && isRefresh && Utilities.exists(config.newUserOverrides)) {
        visResult.reelSet = config.newUserOverrides.reelSet;
        visResult.reelPositions = config.newUserOverrides.reelStops;
        visResult.symbols = config.newUserOverrides.symbols;
      }
    }

    /**
     * Sets the final result based on the result index.
     * @param resultIndex The index of the result to use.
     */
    private setFinalResult(resultIndex?: number): void {
      let resultReel: AnvilVisibleArea;

      if (
        resultIndex !== undefined &&
        this.reelVisResults.length > resultIndex
      ) {
        resultReel = this.reelVisResults[resultIndex];
      } else {
        resultReel = this.reelVisResults[0];
      }

      if (resultReel !== undefined) {
        this.copyResultProperties(resultReel);
      }
    }

    /**
     * Copies properties from the result reel to this visible area.
     * @param resultReel The result reel to copy from.
     */
    private copyResultProperties(resultReel: AnvilVisibleArea): void {
      this.reelPositions = resultReel.reelPositions;
      this.symbols = resultReel.symbols;
      this.columnCount = resultReel.columnCount;
      this.rowCount = resultReel.rowCount;
      this.areaSize = resultReel.areaSize;
      this.reelSet = resultReel.reelSet;
      this.wins = resultReel.wins;

      // Log symbols appearing on vis area (flat and as grid)
    //   try {
    //     const symList = this.symbols?.slice(0, this.areaSize) ?? [];
    //     console.log("[AnvilVisibleArea] Symbols on vis area (flat) =", this.id, symList);
    //     if (this.columnCount > 0 && symList.length > 0) {
    //       const grid: (string | null | undefined)[][] = [];
    //       for (let r = 0; r < this.rowCount; r++) {
    //         const row: (string | null | undefined)[] = [];
    //         for (let c = 0; c < this.columnCount; c++) {
    //           const idx = r * this.columnCount + c;
    //           row.push(idx < symList.length ? symList[idx] : "?");
    //         }
    //         grid.push(row);
    //       }
    //       console.log("[AnvilVisibleArea] Symbols on vis area (grid rows x cols) =", this.id, grid);
    //     }
    //   } catch (e) {
    //     // Swallow debug logging errors
    //   }
    // }
    }

    /**
     * Derives the reel stops for the given vis area.
     * @param config The service configuration being used to parse this visible area.
     * @param visArea The vis area whose reel stops need to be derived.
     * @returns Array of derived reel stops.
     */
    protected deriveReelStops(
      config: AnvilConfiguration,
      visArea: AnvilVisibleArea
    ): number[] {
      const reelStops: number[] = [];
      const reels = Zen.DataManager.getValue<Zen.Dictionary<string[]>>(
        Zen.Slots.SlotData.REELS
      );
      const maxwaysConfig = config.featureInfo?.maxwaysInfo;

      // Determine the dimensions of the reels.
      // By default these are provided in the packet, but respect potential overrides from the service config.
      const columnCount = maxwaysConfig
        ? maxwaysConfig.mainVisSize.x
        : visArea.columnCount;
      const rowCount = maxwaysConfig
        ? maxwaysConfig.mainVisSize.y
        : visArea.rowCount;

      const doSymbolsMatch = this.createSymbolMatcher(config);

      // Determine the reel stop for each column.
      for (let i = 0; i < columnCount; ++i) {
        const reelStop = this.findReelStopForColumn(
          visArea,
          reels,
          i,
          rowCount,
          doSymbolsMatch
        );
        reelStops.push(reelStop);
      }

      return reelStops;
    }

    /**
     * Creates a symbol matching function.
     * @param config The ASF configuration.
     * @returns A function that determines if two symbols match.
     */
    private createSymbolMatcher(
      config: AnvilConfiguration
    ): (sym1: string, sym2: string) => boolean {
      return (sym1: string, sym2: string) => {
        return (
          sym1 === sym2 ||
          (config.symbolSubtypes[sym1] &&
            config.symbolSubtypes[sym1].indexOf(sym2) >= 0) ||
          (config.symbolSubtypes[sym2] &&
            config.symbolSubtypes[sym2].indexOf(sym1) >= 0)
        );
      };
    }

    /**
     * Finds the reel stop for a specific column.
     * @param visArea The visible area.
     * @param reels The reels dictionary.
     * @param columnIndex The column index.
     * @param rowCount The number of rows.
     * @param doSymbolsMatch The symbol matching function.
     * @returns The reel stop for the column.
     */
    private findReelStopForColumn(
      visArea: AnvilVisibleArea,
      reels: Zen.Dictionary<string[]>,
      columnIndex: number,
      rowCount: number,
      doSymbolsMatch: (sym1: string, sym2: string) => boolean
    ): number {
      // Get the symbols that would be in this column from the passed vis area's symbol list.
      // Filter out non-existent symbols (e.g. for maxways games)
      const columnStart = columnIndex * rowCount;
      const columnSymbols = visArea.symbols
        .slice(columnStart, columnStart + rowCount)
        .filter((symbol) => Utilities.exists(symbol));

      // If there are no symbols, default to a reel stop of 0.
      if (columnSymbols.length === 0) {
        return 0;
      }

      // Get the reel strip based on the active reel set for this vis area.
      const reelStripName = `${visArea.reelSet}_${columnIndex + 1}`;
      const reelStrip = reels[reelStripName];

      Zen.assert(
        Zen.Utilities.exists(reelStrip),
        `Unable to find reelStrip: ${reelStripName}`
      );

      return this.findMatchingReelStop(
        reelStrip,
        columnSymbols,
        doSymbolsMatch
      );
    }

    /**
     * Finds the matching reel stop within a reel strip.
     * @param reelStrip The reel strip to search.
     * @param columnSymbols The symbols in the column.
     * @param doSymbolsMatch The symbol matching function.
     * @returns The matching reel stop, or 0 if not found.
     */
    private findMatchingReelStop(
      reelStrip: string[],
      columnSymbols: string[],
      doSymbolsMatch: (sym1: string, sym2: string) => boolean
    ): number {
      let indicesToSkip = 1;

      for (
        let symbolIndex = 0;
        symbolIndex < reelStrip.length;
        symbolIndex += indicesToSkip
      ) {
        indicesToSkip = 1;

        // Iterate through the columns symbols and compare for a match along this section of the strip.
        for (
          let columnIndex = 0;
          columnIndex < columnSymbols.length;
          columnIndex++
        ) {
          const reelStripIndex = Zen.NumberUtilities.mod(
            symbolIndex + columnIndex,
            reelStrip.length
          );
          const reelStripSymbol = reelStrip[reelStripIndex];

          // As soon as a symbol doesn't match, we know this position isn't the correct reel stop, so we can break.
          if (!doSymbolsMatch(reelStripSymbol, columnSymbols[columnIndex])) {
            break;

            // If we get to this point and columnIndex matches the column size, we found all matches.
            // We can determine that the symbol index we started from is the reel stop.
          } else if (columnIndex === columnSymbols.length - 1) {
            return symbolIndex;

            // Optimization: skip symbolIndex ahead further when we pass over a symbol which doesn't match the
            // first symbol in the column. Saves from iterating over some of the symbols twice.
          } else if (
            columnIndex > 0 &&
            !doSymbolsMatch(reelStripSymbol, columnSymbols[0])
          ) {
            ++indicesToSkip;
          }
        }
      }

      // If unable to find matching reelStop - default to 0
      return 0;
    }
  }
}
