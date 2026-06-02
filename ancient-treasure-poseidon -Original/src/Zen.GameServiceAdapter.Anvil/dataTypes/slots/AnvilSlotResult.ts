/// <reference path="AnvilSlotStage.ts" />
/// <reference path="AnvilVisibleArea.ts" />
/// <reference path="winSequences/AnvilWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * The value object of a parsed ASF slot result.
     */
    export class AnvilSlotResult extends ASFSlotResult implements IASFDataContainer {

        /**
         * The current stage
         */
        public currentStage: string;

        /**
         * The next stage
         */
        public nextStage: string;

        /**
         * Collection of all the stages returned by Anvil
         */
        public stages: Dictionary<AnvilSlotStage> = {};

        /**
         * The number of free spins added during retrigger
         */
        public freeSpinsAdded: number;

        /**
         * The amount won from any progressive jackpot bonus.
         */
        public progressiveWin: number;

        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param response The packet response
         */
        public parse( config: AnvilConfiguration, bet: ASFBet, response: any ): void {

            if ( response.Financial ) {
                if ( Utilities.exists( response.Financial.attributes.win ) ) {
                    this.winAmount = parseInt( response.Financial.attributes.win, 10 );
                } else {
                    this.winAmount = 0;
                }

                if ( Utilities.exists( response.Financial.attributes.totalWin ) ) {
                    this.totalWinAmount = parseInt( response.Financial.attributes.totalWin, 10 );
                } else {
                    this.totalWinAmount = 0;
                }

                // Populate the additional progressive win field only if there is a progressive result.
                if ( Utilities.exists( response.Financial.attributes.progressiveWin ) ) {
                    this.progressiveWin = parseInt( response.Financial.attributes.progressiveWin, 10 );
                    this.totalWinAmount += this.progressiveWin;
                } else {
                    this.progressiveWin = 0;
                }
            } else {
                this.winAmount = 0;
                this.totalWinAmount = 0;
                this.progressiveWin = 0;
            }

            if ( response.Slot ) {
                let slotResponse: any = response.Slot;

                slotResponse.Stage = ArrayUtilities.wrapAsArray( slotResponse.Stage );

                for ( let stageResponse of slotResponse.Stage ) {
                    let stage = new AnvilSlotStage();
                    stage.parse( config, bet, stageResponse );
                    this.stages[stage.name] = stage;
                }

                this.currentStage = String( slotResponse.attributes.stage );
                if ( Utilities.exists( slotResponse.attributes.nextStage ) ) {
                    this.nextStage = String( slotResponse.attributes.nextStage );
                } else {
                    this.nextStage = this.reelSet;
                }

                let currentStage = this.stages[this.currentStage];
                const nextStage = this.stages[this.nextStage];

                if ( !currentStage ) {
                    currentStage = nextStage;
                }

                if ( currentStage ) {
                    this.visArea = currentStage.visArea;
                    this.reelSet = currentStage.visArea?.reelSet;

                    if ( this.visArea !== undefined ) {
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

                if ( nextStage ) {
                    this.nextReelSet = nextStage.visArea?.reelSet;

                    if ( this.freeSpinsAwarded === undefined ) {
                        this.freeSpinsAwarded = nextStage.freeSpinsAwarded;
                    }
                    if ( this.freeSpinsRemaining === undefined ) {
                        this.freeSpinsRemaining = nextStage.freeSpinsRemaining;
                    }
                    if ( this.freeSpinsAdded === undefined ) {
                        this.freeSpinsAdded = nextStage.freeSpinsAdded;
                    }
                }

                this.validateReelSets( config );
            }
        }

        /**
         * Validate the reel sets. Must be done after most primary parsing is complete.
         * @param config The ASF configuration
         */
        public validateReelSets( config: AnvilConfiguration ) {
            if ( !this.reelSet ) {
                this.reelSet = this.nextReelSet;
            }

            // Use the reelResultOverride for populating slot data if configured.
            if ( !this.visArea && config.reelResultOverrides.getValue() !== undefined ) {
                const sourceStage = this.stages[config.reelResultOverrides.getValue()];
                this.visArea = sourceStage.visArea;

                if ( !this.reelSet ) {
                    this.reelSet = sourceStage.visArea.reelSet;
                }
                if ( !this.nextReelSet ) {
                    this.nextReelSet = sourceStage.visArea.reelSet;
                }
            }
        }
    }
}