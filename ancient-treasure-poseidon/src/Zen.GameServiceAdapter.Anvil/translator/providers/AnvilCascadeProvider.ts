/// <reference path="AnvilBaseReelProvider.ts" />

module Zen.GameServiceAdapter {

    /**
     * Data Provider specific for cascading reels in Anvil
     */
    export class AnvilCascadeProvider extends AnvilBaseReelProvider {

        /**
         * The name of the data provider
         */
        public readonly name: string = "AnvilCascadeProvider";

        /**
         * Provides the symbol state
         * @param state The game state
         */
        protected getSpinResult(state: string): Zen.Slots.ISpinResult {
            const slotData = ASFClient.getContainer<AnvilSlotResult>(ASFCollection.SLOT_RESULTS);

            const resultSourceFeature = (this._config.reelResultOverrides.getValue(slotData.currentStage) ?? slotData.currentStage);
            // console.log("Inside AnvilCascadeProvider getSpinResult function slotData - ", slotData)
            // console.log("Inside AnvilCascadeProvider getSpinResult function resultSourceFeature - ", resultSourceFeature)
            let stage: AnvilSlotStage = slotData.stages[resultSourceFeature];

            // console.log("Inside AnvilCascadeProvider getSpinResult function stage - ", stage)
            if (!stage || !stage.visArea) {
                stage = slotData.stages[slotData.nextStage];
            }

            let reelResults: AnvilVisibleArea = stage.visArea;

            let result = new ASFSpinResult();
            // console.log("Inside AnvilCascadeProvider getSpinResult function result - ", result)
            // console.log("Inside AnvilCascadeProvider getSpinResult function reelResults - ", reelResults)
            result.reelState = new ASFReelState(this._config, reelResults.reelVisResults[reelResults.reelVisResults.length - 1], slotData);
            result.cascades = this.generateReelCascades(state, slotData, result, reelResults);
            result.winAmount = slotData.winAmount;
            result.totalWinAmount = slotData.totalWinAmount;
            result.activeMultiplier = stage.activeMultiplier;
            result.nextMultiplier = slotData.stages[slotData.nextStage].activeMultiplier;

            this.validateReelState(result.reelState);
            return result;
        }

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
            if (!reelResults) {
                return undefined;
            }

            const cascadeList = this.generateMainViewCascades(gameState, slotData, result, reelResults, slotData.rowCount, slotData.columnCount);
            if (cascadeList && cascadeList.length > 0) {
                (result.reelState as ASFReelState).symbolList = cascadeList[cascadeList.length - 1].endState;
            }

            return cascadeList;
        }

        /**
         * Generates cascades based on the provided main view area settings.
         * @param gameState The active game state for the given cascades.
         * @param slotData The slot data associated with this result.
         * @param result The full spin result which contained the cascades.
         * @param reelResults The reel results containing the raw cascade data.
         * @param rowCount The row count of the main view to use when calculating cascade locations.
         * @param columnCount The column count of the main view to use when calculating cascade locations.
         */
        protected generateMainViewCascades(
            gameState: string,
            slotData: AnvilSlotResult,
            result: ASFSpinResult,
            reelResults: AnvilVisibleArea,
            rowCount: number,
            columnCount: number
        ): ASFCascadeResult[] {
            // If there was only one reel result, then we know immediately that there won't be any cascades.
            if (reelResults.reelVisResults.length === 1) {
                return this.handleSingleReelResult(reelResults.reelVisResults[0], gameState, result);
            }

            let cascadeList: ASFCascadeResult[] = [];
            for (let slideIndex = 0; slideIndex < reelResults.reelVisResults.length; slideIndex++) {
                const isLastSlide = (slideIndex === reelResults.reelVisResults.length - 1);
                const slide = reelResults.reelVisResults[slideIndex];

                const cascade = this.createCascadeFromSlide(slide, slideIndex, reelResults, isLastSlide);
                this.processWinSequencesForCascade(slide, gameState, cascade, cascadeList, isLastSlide, slideIndex);
                this.processExplodedPositions(cascade, columnCount, rowCount);
                this.processCascadePositions(cascade, columnCount, rowCount);

                cascadeList.push(cascade);
            }

            return this.cleanupCascadeList(cascadeList);
        }

        /**
         * Handles the case when there's only one reel result (no cascades).
         * @param slide The single reel slide.
         * @param gameState The active game state.
         * @param result The spin result to add sequences to.
         */
        private handleSingleReelResult(slide: any, gameState: string, result: ASFSpinResult): ASFCascadeResult[] {
            let winSequences: AnvilWinSequence[] = [];
            if (slide.wins?.sequences !== undefined) {
                winSequences = this.processWinSequences(slide.wins.sequences, gameState) as AnvilWinSequence[];
            }

            // If there ARE win sequences despite there being only one result, the wins must be ones which don't result in cascades.
            // Sometimes certain win sequences (such as feature triggers) don't explode & cascade, essentially acting as blockers.
            // In those cases, store the wins right on the spin result instead.
            for (const sequence of winSequences) {
                result.addSequence(sequence);
            }

            return undefined;
        }

        /**
         * Creates a cascade result from a reel slide.
         * @param slide The reel slide data.
         * @param slideIndex The index of the slide.
         * @param reelResults The complete reel results.
         * @param isLastSlide Whether this is the last slide.
         */
        private createCascadeFromSlide(slide: any, slideIndex: number, reelResults: AnvilVisibleArea, isLastSlide: boolean): ASFCascadeResult {
            const cascade = new ASFCascadeResult();
            cascade.id = slide.id;
            cascade.explodePositions = undefined;
            cascade.cascadePositions = undefined;
            cascade.addedSymbols = undefined;
            cascade.isFeatureTrigger = false;

            cascade.startState = slide.symbols;
            if (!isLastSlide) {
                cascade.endState = reelResults.reelVisResults[slideIndex + 1].symbols;
            }

            return cascade;
        }

        /**
         * Processes win sequences for a cascade and handles feature triggers.
         * @param slide The reel slide containing win data.
         * @param gameState The active game state.
         * @param cascade The cascade to process sequences for.
         * @param cascadeList The list of all cascades.
         * @param isLastSlide Whether this is the last slide.
         * @param slideIndex The index of the current slide.
         */
        private processWinSequencesForCascade(slide: any, gameState: string, cascade: ASFCascadeResult, cascadeList: ASFCascadeResult[], isLastSlide: boolean, slideIndex: number): void {
            let winSequences: AnvilWinSequence[] = [];
            if (slide.wins?.sequences !== undefined) {
                winSequences = this.processWinSequences(slide.wins.sequences, gameState) as AnvilWinSequence[];
            }

            if (winSequences.length > 0) {
                const slideWinSequences: ASFWinSequence[] = winSequences.filter((s) => s.cascadeRound === slideIndex);

                for (let i = slideWinSequences.length - 1; i >= 0; --i) {
                    const sequence = slideWinSequences[i];
                    let targetCascade = cascade;

                    // If this is the last reel result, there won't be a cascade generated based on it.
                    // However the service may have returned win sequences as being attached to this slide.
                    // In that case specifically, attach them to the previous cascade so the client may present them.
                    if (isLastSlide && cascadeList.length > 0) {
                        targetCascade = cascadeList[cascadeList.length - 1];
                        slideWinSequences.splice(i, 1);
                    }

                    targetCascade.addSequence(sequence);

                    // Mark the target cascade as a feature trigger if any sequences were triggers.
                    if (sequence.isFeatureTrigger) {
                        targetCascade.isFeatureTrigger = true;
                    }
                }

                // If there were any wins on this sequence, then it should have exploded symbols.
                if (slideWinSequences.length > 0) {
                    this.setExplodedPositions(cascade, slideWinSequences);
                }
            }
        }

        /**
         * Sets the exploded positions for a cascade based on win sequences.
         * @param cascade The cascade to set exploded positions for.
         * @param slideWinSequences The win sequences that caused explosions.
         */
        private setExplodedPositions(cascade: ASFCascadeResult, slideWinSequences: ASFWinSequence[]): void {
            cascade.explodePositions = [];
            for (let sequence of slideWinSequences) {
                for (let position of sequence.positions) {
                    if (cascade.explodePositions.indexOf(position) < 0) {
                        cascade.explodePositions.push(position);
                    }
                }
            }
        }

        /**
         * Processes exploded positions and prepares column data for cascade calculations.
         * @param cascade The cascade to process.
         * @param columnCount The number of columns.
         * @param rowCount The number of rows.
         */
        private processExplodedPositions(cascade: ASFCascadeResult, columnCount: number, rowCount: number): void {
            let columnData: number[][] = [];
            for (let i = 0; i < columnCount; i++) {
                columnData[i] = [];
            }

            if (cascade.explodePositions) {
                cascade.cascadePositions = {};

                for (let column = 0; column < columnCount; column++) {
                    for (let row = 0; row < rowCount; row++) {
                        const position = this._config.mapTopLeftPosition((row * columnCount) + column);
                        if (cascade.explodePositions.indexOf(position) >= 0) {
                            columnData[column].push(row);
                        }
                    }
                }
            }

            this.processColumnData(cascade, columnData, columnCount, rowCount);
        }

        /**
         * Processes column data to determine cascade positions and added symbols.
         * @param cascade The cascade to process.
         * @param columnData The column data containing exploded positions.
         * @param columnCount The number of columns.
         * @param rowCount The number of rows.
         */
        private processColumnData(cascade: ASFCascadeResult, columnData: number[][], columnCount: number, rowCount: number): void {
            for (let i = 0; i < columnCount; i++) {
                let rowsWithExplodedSymbols = columnData[i];
                rowsWithExplodedSymbols.sort((a, b) => a - b);

                this.processAddedSymbols(cascade, rowsWithExplodedSymbols, i, columnCount);
                this.processCascadeMovement(cascade, rowsWithExplodedSymbols, i, columnCount, rowCount);
            }
        }

        /**
         * Processes added symbols for a specific column.
         * @param cascade The cascade to process.
         * @param rowsWithExplodedSymbols The rows that had symbols removed.
         * @param columnIndex The column index being processed.
         * @param columnCount The total number of columns.
         */
        private processAddedSymbols(cascade: ASFCascadeResult, rowsWithExplodedSymbols: number[], columnIndex: number, columnCount: number): void {
            if (cascade.endState !== undefined) {
                if (cascade.addedSymbols === undefined) {
                    cascade.addedSymbols = {};
                }

                for (let j = 0; j < rowsWithExplodedSymbols.length; j++) {
                    let position = this._config.mapTopLeftPosition((j * columnCount) + columnIndex);
                    cascade.addedSymbols[position] = cascade.endState[position];
                }
            }
        }

        /**
         * Processes cascade movement for symbols in a specific column.
         * @param cascade The cascade to process.
         * @param rowsWithExplodedSymbols The rows that had symbols removed.
         * @param columnIndex The column index being processed.
         * @param columnCount The total number of columns.
         * @param rowCount The total number of rows.
         */
        private processCascadeMovement(cascade: ASFCascadeResult, rowsWithExplodedSymbols: number[], columnIndex: number, columnCount: number, rowCount: number): void {
            // If there is any data and it wasn't the size of the entire column, some symbols may cascade.
            if ((rowsWithExplodedSymbols.length > 0) && (rowsWithExplodedSymbols.length < rowCount)) {

                // Create a bottom-to-top list of the rows whose symbols weren't removed.
                let bottomUpRowsWithoutExplodedSymbols: number[] = [];
                for (let j = rowCount - 1; j >= 0; j--) {
                    if (rowsWithExplodedSymbols.indexOf(j) < 0) {
                        bottomUpRowsWithoutExplodedSymbols.push(j);
                    }
                }

                // Scan upwards from the bottom of the column.
                let toPosition: number = rowCount - 1;

                while (bottomUpRowsWithoutExplodedSymbols.length > 0) {
                    let fromPosition = bottomUpRowsWithoutExplodedSymbols.shift();

                    // If the position of the next surviving symbol doesn't match the next lowest position in the column, then there
                    // must be positions below it which exploded. Map that it should travel down to this position.
                    if (fromPosition !== toPosition) {
                        cascade.cascadePositions[this._config.mapTopLeftPosition((fromPosition * columnCount) + columnIndex)] =
                            this._config.mapTopLeftPosition((toPosition * columnCount) + columnIndex);
                    }
                    toPosition--;
                }
            }
        }

        /**
         * Processes cascade positions (legacy method for backward compatibility).
         * @param cascade The cascade to process.
         * @param columnCount The number of columns.
         * @param rowCount The number of rows.
         */
        private processCascadePositions(cascade: ASFCascadeResult, columnCount: number, rowCount: number): void {
            // This method is kept for backward compatibility but the actual processing
            // is now handled in processExplodedPositions and processColumnData
        }

        /**
         * Cleans up the cascade list by removing unnecessary cascades.
         * @param cascadeList The list of cascades to clean up.
         */
        private cleanupCascadeList(cascadeList: ASFCascadeResult[]): ASFCascadeResult[] {
            if (cascadeList.length > 0) {
                let lastCascade = cascadeList[cascadeList.length - 1];
                if (
                    (lastCascade.id !== "Initial") &&
                    (lastCascade.explodePositions === undefined) &&
                    (lastCascade.winSequences === undefined) &&
                    (lastCascade.triggerSequences === undefined)
                ) {
                    cascadeList.pop();
                } else if ((cascadeList.length === 1) && !cascadeList[0].isFeatureTrigger) {
                    cascadeList = undefined;
                }
            }

            if ((cascadeList !== undefined) && (cascadeList.length === 0)) {
                cascadeList = undefined;
            }

            return cascadeList;
        }

        /**
         * Processes the given win sequences in-place, assigning their appropriate metadata and sequence types.
         * @param sequences The sequences to process.
         * @param gameState The active game state for the given cascades.
         */
        private processWinSequences(sequences: ASFWinSequence[], gameState: string): ASFWinSequence[] {

            for (const sequence of sequences) {

                // Pull feature-specific meta data.
                if (Utilities.exists(sequence.metaData)) {
                    if (sequence.metaData[gameState] !== undefined) {
                        sequence.metaData = sequence.metaData[gameState];
                    } else {
                        sequence.metaData = sequence.metaData.ALL;
                    }
                    if (Utilities.exists(sequence.metaData.freeSpinsAwarded)) {
                        sequence.freeSpinsAwarded = Number(sequence.metaData.freeSpinsAwarded);
                    }
                    if (Utilities.exists(sequence.metaData.sequenceType)) {
                        sequence.sequenceType = sequence.metaData.sequenceType;
                    }
                }

                // If it's meant to be ignored, stop here.
                if (sequence.sequenceType === ASFWinSequenceType.IGNORE) {
                    continue;
                }

                // If no sequenceType is determined by its metadata config, figure it out.
                if ((sequence.sequenceType === undefined) || (sequence.sequenceType === ASFWinSequenceType.UNKNOWN)) {
                    if (sequence.isFeatureTrigger) {
                        if (this._config.gameType === ASFGameType.LINES) {
                            sequence.sequenceType = ASFWinSequenceType.FEATURE_TRIGGER;
                        } else {
                            sequence.sequenceType = ASFWinSequenceType.STANDARD;
                        }
                    } else {
                        sequence.sequenceType = ASFWinSequenceType.STANDARD;
                    }
                }
            }

            return sequences;
        }
    }
}