/// <reference path="AnvilSlotStage.ts" />
/// <reference path="AnvilVisibleArea.ts" />
/// <reference path="winSequences/AnvilWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * The value object of a parsed ASF slot result.
     */
    export class AnvilSlotResult extends ASFSlotResult implements IASFDataContainer {
      /**
       * The current stage identifier.
       */
      public currentStage: string;

      /**
       * The next stage identifier.
       */
      public nextStage: string;

      /**
       * Dictionary of all stages returned by Anvil.
       */
      public stages: Dictionary<AnvilSlotStage> = {};

      /**
       * Number of free spins added during retrigger.
       */
      public freeSpinsAdded: number;

      /**
       * Amount won from any progressive jackpot bonus.
       */
      public progressiveWin: number;

      /**
       * Main entry point for parsing the packet response data.
       * @param config The ASF configuration
       * @param bet The current bet
       * @param response The packet response
       */
      public parse(
        config: AnvilConfiguration,
        bet: ASFBet,
        response: any
      ): void {
        // Parse financial data (win amounts, progressive wins)
        this.parseFinancial(response);
        // Parse slot stages and their attributes if present
        if (response.Slot) {
          this.parseSlotStages(config, bet, response.Slot);
          this.parseStageAttributes(response.Slot);
          this.assignStageData();
          this.assignNextStageData();
          this.validateReelSets(config);
        }
      }

      /**
       * Parses financial information from the response.
       * Sets winAmount, totalWinAmount, and progressiveWin.
       */
      private parseFinancial(response: any): void {
        if (response.Financial) {
          this.winAmount = Utilities.exists(response.Financial.attributes.win)
            ? parseInt(response.Financial.attributes.win, 10)
            : 0;
          this.totalWinAmount = Utilities.exists(
            response.Financial.attributes.totalWin
          )
            ? parseInt(response.Financial.attributes.totalWin, 10)
            : 0;
          if (Utilities.exists(response.Financial.attributes.progressiveWin)) {
            this.progressiveWin = parseInt(
              response.Financial.attributes.progressiveWin,
              10
            );
            this.totalWinAmount += this.progressiveWin;
          } else {
            this.progressiveWin = 0;
          }
        } else {
          this.winAmount = 0;
          this.totalWinAmount = 0;
          this.progressiveWin = 0;
        }
      }

      /**
       * Parses all slot stages from the response and stores them in the stages dictionary.
       */
      private parseSlotStages(
        config: AnvilConfiguration,
        bet: ASFBet,
        slotResponse: any
      ): void {
        slotResponse.Stage = ArrayUtilities.wrapAsArray(slotResponse.Stage);
        for (let stageResponse of slotResponse.Stage) {
          let stage = new AnvilSlotStage();
          stage.parse(config, bet, stageResponse);
          this.stages[stage.name] = stage;
        }
      }

      /**
       * Parses the current and next stage attributes from the slot response.
       */
      private parseStageAttributes(slotResponse: any): void {
        this.currentStage = String(slotResponse.attributes.stage);
        if (Utilities.exists(slotResponse.attributes.nextStage)) {
          this.nextStage = String(slotResponse.attributes.nextStage);
        } else {
          this.nextStage = this.reelSet;
        }
      }

      /**
       * Assigns data from the current stage to the result object.
       */
      private assignStageData(): void {
        let currentStage = this.stages[this.currentStage];
        const nextStage = this.stages[this.nextStage];
        if (!currentStage) {
          currentStage = nextStage;
        }
        if (currentStage) {
          this.visArea = currentStage.visArea;
          this.reelSet = currentStage.visArea?.reelSet;
          if (this.visArea !== undefined) {
            this.reelPositions = this.visArea.reelPositions;
            this.rowCount = this.visArea.rowCount;
            this.columnCount = this.visArea.columnCount;
          }
          this.wins = currentStage.wins;
          this.freeSpinsAwarded = currentStage.freeSpinsAwarded;
          this.freeSpinsRemaining = currentStage.freeSpinsRemaining;
          this.freeSpinsAdded = currentStage.freeSpinsAdded;
        } else {
          this.freeSpinsAwarded = undefined;
          this.freeSpinsRemaining = undefined;
          this.freeSpinsAdded = undefined;
        }
      }

      /**
       * Assigns data from the next stage to the result object if not already set.
       */
      private assignNextStageData(): void {
        const nextStage = this.stages[this.nextStage];
        if (nextStage) {
          this.nextReelSet = nextStage.visArea?.reelSet;
          if (this.freeSpinsAwarded === undefined) {
            this.freeSpinsAwarded = nextStage.freeSpinsAwarded;
          }
          if (this.freeSpinsRemaining === undefined) {
            this.freeSpinsRemaining = nextStage.freeSpinsRemaining;
          }
          if (this.freeSpinsAdded === undefined) {
            this.freeSpinsAdded = nextStage.freeSpinsAdded;
          }
        }
      }

      /**
       * Validates and assigns reel sets after parsing is complete.
       * Uses reelResultOverride if configured.
       * @param config The ASF configuration
       */
      public validateReelSets(config: AnvilConfiguration) {
        if (!this.reelSet) {
          this.reelSet = this.nextReelSet;
        }

        // Use the reelResultOverride for populating slot data if configured.
        if (
          !this.visArea &&
          config.reelResultOverrides.getValue() !== undefined
        ) {
          const sourceStage =
            this.stages[config.reelResultOverrides.getValue()];
          this.visArea = sourceStage.visArea;

          if (!this.reelSet) {
            this.reelSet = sourceStage.visArea.reelSet;
          }
          if (!this.nextReelSet) {
            this.nextReelSet = sourceStage.visArea.reelSet;
          }
        }
      }
    }
}