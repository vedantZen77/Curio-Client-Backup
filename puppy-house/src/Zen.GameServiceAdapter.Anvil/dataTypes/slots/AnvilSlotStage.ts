/// <reference path="AnvilVisibleArea.ts" />
/// <reference path="winSequences/AnvilWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * The value object of a parsed ASF slot result.
     */
    export class AnvilSlotStage {

        /**
         * The name of the stage
         */
        public name: string;

        /**
         * The stage's base multiplier
         */
        public activeMultiplier?: number;

        /**
         * The stage's total win amount
         */
        public totalWinAmount: number;

        /**
         * The stage's win amount
         */
        public winAmount: number;

        /**
         * Collection of all the result sets returned by Anvil
         */
        public reelResults: Dictionary<AnvilVisibleArea> = {};

        /**
         * The final visible area
         */
        public visArea: AnvilVisibleArea;

        /**
         * Array of reel result IDs
         */
        public reelResultIDs: string[] = [];

        /**
         * The collection of win sequences
         */
        public wins: AnvilWinSequenceCollection;

        /**
         * Number of free spins remaining
         */
        public freeSpinsRemaining: number;

        /**
         * Number of free spins awarded
         */
        public freeSpinsAwarded: number;

        /**
         * Number of free spins added
         */
        public freeSpinsAdded: number;

        /**
         * The stage's slot state (from ASF)
         */
        public slotState: ASFSlotState;

        /**
         * Raw packet response data for this stage (stored for accessing Win multipliers)
         */
        public rawStageResponse?: any;

        /**
         * Parse the packet response data
         * @param config The ASF configuration
         * @param bet The current bet
         * @param stageResponse The packet response
         */
        public parse(config: AnvilConfiguration, bet: ASFBet, stageResponse: any): void {
            // Store raw response for accessing Win multipliers
            this.rawStageResponse = stageResponse;
            
            this.parseStageAttributes(stageResponse);
            this.parseFreeSpins(stageResponse);
            this.parseVisibleAreaAndWins(config, bet, stageResponse);
        }

        /**
         * Parses basic stage attributes such as name, state, multiplier, and win amounts.
         */
        private parseStageAttributes(stageResponse: any): void {
            this.name = String(stageResponse.attributes.name);
            this.slotState = (parseInt(stageResponse.attributes.state, 10) as ASFSlotState);

            if (Utilities.exists(stageResponse.attributes.multiplier)) {
                this.activeMultiplier = parseInt(stageResponse.attributes.multiplier, 10);
            }
            if (Utilities.exists(stageResponse.attributes.win)) {
                this.winAmount = parseInt(stageResponse.attributes.win, 10);
            }
            if (Utilities.exists(stageResponse.attributes.totalWin)) {
                this.totalWinAmount = parseInt(stageResponse.attributes.totalWin, 10);
            }
        }

        /**
         * Parses free spins information from both attributes and nested FreeSpins object.
         */
        private parseFreeSpins(stageResponse: any): void {
            if (Utilities.exists(stageResponse.attributes.freeSpins)) {
                this.freeSpinsRemaining = parseInt(stageResponse.attributes.freeSpins, 10);
            }
            if (Utilities.exists(stageResponse.attributes.freeSpinTotalAwarded)) {
                this.freeSpinsAwarded = parseInt(stageResponse.attributes.freeSpinTotalAwarded, 10);
            }
            if (Utilities.exists(stageResponse.FreeSpins)) {
                this.freeSpinsAwarded = parseInt(stageResponse.FreeSpins.attributes.totalAwarded, 10);
                this.freeSpinsRemaining = parseInt(stageResponse.FreeSpins.attributes.remaining, 10);
                this.freeSpinsAdded = parseInt(stageResponse.FreeSpins.attributes.awarded, 10);
            }
        }

        /**
         * Parses the visible area and win sequences, including sub-areas if needed.
         */
        private parseVisibleAreaAndWins(config: AnvilConfiguration, bet: ASFBet, stageResponse: any): void {
            // console.log("Inside parseVisibleAreaAndWins stageResponse - ", stageResponse)
            // console.log("Inside parseVisibleAreaAndWins config - ", config)
            if (Utilities.exists(stageResponse.Spins?.Spin)) {
                this.visArea = new AnvilVisibleArea();
                this.visArea.id = this.name;
                this.visArea.parse(config, stageResponse.Spins.Spin, bet, undefined, this.name);
                this.wins = this.visArea.wins;
                this.parseSubAreaWins(config);
            }
        }

        /**
         * If additional wins are used, aggregates win sequences from sub visible areas.
         */
        private parseSubAreaWins(config: AnvilConfiguration): void {
            if (config.useAdditionalWins) {
                this.visArea.reelVisResults.slice(1).forEach(visArea => {
                    const wins: AnvilWinSequenceCollection = visArea.wins;
                    if (Utilities.exists(wins)) {
                        if (!Utilities.exists(this.wins)) {
                            this.wins = new AnvilWinSequenceCollection();
                        }
                        wins.sequences.forEach(win => this.wins.addSequence(win));
                    }
                });
            }
        }
    }
}