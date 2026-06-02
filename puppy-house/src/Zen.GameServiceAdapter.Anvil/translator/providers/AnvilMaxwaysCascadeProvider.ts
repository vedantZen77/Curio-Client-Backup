module Zen.GameServiceAdapter {
  /**
   * Data Provider specific for cascading maxways reels in Anvil.
   * Extends the base cascade provider to handle maxways-specific cascade mechanics
   * including bonus reel processing and dynamic reel sizing.
   */
  export class AnvilMaxwaysCascadeProvider extends AnvilCascadeProvider {
    /**
     * The name of the data provider
     */
    public readonly name: string = "AnvilMaxwaysCascadeProvider";

    /**
     * Returns an array of cascade information objects based on the current spin result, or undefined if there are no cascades.
     * @param gameState The active game state for the given cascades.
     * @param slotData The slot data associated with this result.
     * @param result The full spin result which contained the cascades.
     * @param reelResults The reel results containing the raw cascade data.
     */
    protected generateReelCascades(
      gameState: string,
      slotData: AnvilSlotResult,
      result: ASFSpinResult,
      reelResults: AnvilVisibleArea
    ): ASFCascadeResult[] {
      const settings = this._config.featureInfo.maxwaysInfo;
      const view = settings.mainVisSize;

      const cascadeList: ASFCascadeResult[] = this.generateMainViewCascades(
        gameState,
        slotData,
        result,
        reelResults,
        view.y,
        view.x
      );

      this.updateReelStateFromCascades(result, cascadeList);
      this.processBonusReels(cascadeList, settings);

      return cascadeList;
    }

    /**
     * Updates the reel state with the final cascade end state.
     * @param result The spin result to update.
     * @param cascadeList The list of cascades.
     */
    private updateReelStateFromCascades(
      result: ASFSpinResult,
      cascadeList: ASFCascadeResult[]
    ): void {
      if (cascadeList && cascadeList.length > 0) {
        (result.reelState as ASFReelState).symbolList =
          cascadeList[cascadeList.length - 1].endState;
      }
    }

    /**
     * Processes bonus reels for maxways games.
     * @param cascadeList The list of cascades to process bonus reels for.
     * @param settings The maxways settings containing bonus reel configuration.
     */
    private processBonusReels(
      cascadeList: ASFCascadeResult[],
      settings: any
    ): void {
      if (
        !Zen.Utilities.exists(cascadeList) ||
        !Zen.Utilities.exists(settings.bonusReels)
      ) {
        return;
      }

      for (const bonusReel of settings.bonusReels) {
        this.processBonusReel(cascadeList, bonusReel);
      }
    }

    /**
     * Processes a single bonus reel for all cascades.
     * @param cascadeList The list of cascades to process.
     * @param bonusReel The bonus reel configuration.
     */
    private processBonusReel(
      cascadeList: ASFCascadeResult[],
      bonusReel: any
    ): void {
      const bonusReelSize = this.calculateBonusReelSize(bonusReel);

      for (const cascade of cascadeList) {
        this.processBonusReelForCascade(cascade, bonusReel, bonusReelSize);
      }
    }

    /**
     * Calculates the size of a bonus reel.
     * @param bonusReel The bonus reel configuration.
     * @returns The size of the bonus reel.
     */
    private calculateBonusReelSize(bonusReel: any): number {
      return bonusReel.endIndex - bonusReel.startIndex + 1;
    }

    /**
     * Processes a bonus reel for a specific cascade.
     * @param cascade The cascade to process.
     * @param bonusReel The bonus reel configuration.
     * @param bonusReelSize The size of the bonus reel.
     */
    private processBonusReelForCascade(
      cascade: ASFCascadeResult,
      bonusReel: any,
      bonusReelSize: number
    ): void {
      const nonExplodedPositions = this.getNonExplodedPositions(
        cascade,
        bonusReel
      );
      const numExplodedBonusReelSymbols =
        bonusReelSize - nonExplodedPositions.length;

      this.processCascadeMovementForBonusReel(
        cascade,
        bonusReel,
        nonExplodedPositions
      );
      this.processAddedSymbolsForBonusReel(
        cascade,
        bonusReel,
        numExplodedBonusReelSymbols
      );
    }

    /**
     * Gets the positions in a bonus reel that were not exploded.
     * @param cascade The cascade to check.
     * @param bonusReel The bonus reel configuration.
     * @returns Array of non-exploded positions.
     */
    private getNonExplodedPositions(
      cascade: ASFCascadeResult,
      bonusReel: any
    ): number[] {
      const nonExplodedPositions: number[] = [];

      for (let i = bonusReel.startIndex; i <= bonusReel.endIndex; ++i) {
        if (cascade.explodePositions.indexOf(i) < 0) {
          nonExplodedPositions.push(i);
        }
      }

      return nonExplodedPositions;
    }

    /**
     * Processes cascade movement for symbols within a bonus reel.
     * @param cascade The cascade to process.
     * @param bonusReel The bonus reel configuration.
     * @param nonExplodedPositions The positions that were not exploded.
     */
    private processCascadeMovementForBonusReel(
      cascade: ASFCascadeResult,
      bonusReel: any,
      nonExplodedPositions: number[]
    ): void {
      let toPosition: number = bonusReel.startIndex;

      while (nonExplodedPositions.length > 0) {
        const fromPosition = nonExplodedPositions.shift();

        // If the position of the next surviving symbol doesn't match the next lowest index in the bonus reel, then there
        // must be positions before it which exploded. Map that it should travel over to this position.
        if (fromPosition !== toPosition) {
          cascade.cascadePositions[fromPosition] = toPosition;
        }
        toPosition++;
      }
    }

    /**
     * Processes added symbols for a bonus reel.
     * @param cascade The cascade to process.
     * @param bonusReel The bonus reel configuration.
     * @param numExplodedBonusReelSymbols The number of symbols that exploded in the bonus reel.
     */
    private processAddedSymbolsForBonusReel(
      cascade: ASFCascadeResult,
      bonusReel: any,
      numExplodedBonusReelSymbols: number
    ): void {
      // If any exploded, use the end state to determine which symbols should be inserted into the opened positions.
      if (numExplodedBonusReelSymbols > 0) {
        const firstInsertPosition =
          bonusReel.endIndex - numExplodedBonusReelSymbols + 1;

        for (
          let insertPosition = firstInsertPosition;
          insertPosition <= bonusReel.endIndex;
          insertPosition++
        ) {
          cascade.addedSymbols[insertPosition] =
            cascade.endState[insertPosition];
        }
      }
    }
  }
}
