module Zen.GameServiceAdapter {

    /**
     * A collection of win results for Anvil games.
     * Handles the parsing and processing of win sequence data from Anvil packets,
     * including feature triggers, free spins awards, and position mapping.
     */
    export class AnvilWinSequenceCollection extends ASFStandardWinSequenceCollection {

        /**
         * Parse the win results from the packet data.
         * @param config The ASF configuration.
         * @param visArea The current vis area.
         * @param bet The current bet.
         * @param inFreeSpins NOT USED by Anvil - IGNORE!
         * @param isCondensed TRUE if using condensed wins.
         * @param packetData The packet data.
         * @param parentVisArea The parent visible area for cascade games.
         * @param stage The current game stage.
         */
        public parse(
            config: ASFConfiguration,
            visArea: AnvilVisibleArea,
            bet: ASFBet,
            inFreeSpins: boolean,
            packetData: any,
            parentVisArea?: AnvilVisibleArea,
            stage?: string
        ): void {
            this.winAmount = 0;

            if (!packetData) {
                return;
            }

            packetData = ArrayUtilities.wrapAsArray(packetData);
            this.sequences = undefined;

            for (let winData of packetData) {
                const win = this.createWinSequence(winData);

                if (this.shouldSkipWinSequence(config, win)) {
                    continue;
                }

                this.processWinSequence(config, win, winData, visArea, parentVisArea, stage);
                this.addSequence(win);
            }
        }

        /**
         * Creates a new win sequence from win data.
         * @param winData The win data from the packet.
         * @returns A new AnvilWinSequence instance.
         */
        private createWinSequence(winData: any): AnvilWinSequence {
            const win = new AnvilWinSequence();

            if (winData.attributes.reason !== undefined) {
                win.id = String(winData.attributes.reason);
            } else {
                win.id = String(winData.attributes.id);
            }

            return win;
        }

        /**
         * Determines if a win sequence should be skipped based on configuration.
         * @param config The ASF configuration.
         * @param win The win sequence to check.
         * @returns True if the win sequence should be skipped, false otherwise.
         */
        private shouldSkipWinSequence(config: ASFConfiguration, win: AnvilWinSequence): boolean {
            if (!config || !config.winSequences) {
                return false;
            }

            const winConfig = config.winSequences[win.id];
            return winConfig && (winConfig.sequenceType === ASFWinSequenceType.IGNORE);
        }

        /**
         * Processes a win sequence with all its properties.
         * @param config The ASF configuration.
         * @param win The win sequence to process.
         * @param winData The original win data.
         * @param visArea The current visible area.
         * @param parentVisArea The parent visible area for cascade games.
         * @param stage The current game stage.
         */
        private processWinSequence(config: ASFConfiguration, win: AnvilWinSequence, winData: any, visArea: AnvilVisibleArea, parentVisArea?: AnvilVisibleArea, stage?: string): void {
            this.processWinConfiguration(config, win, stage);
            this.processWinProperties(config, win, winData, visArea);
            this.processWinPositions(config, win, winData, visArea, parentVisArea);
            this.processFreeSpinsAward(win);
        }

        /**
         * Processes win configuration and metadata.
         * @param config The ASF configuration.
         * @param win The win sequence to process.
         * @param stage The current game stage.
         */
        private processWinConfiguration(config: ASFConfiguration, win: AnvilWinSequence, stage?: string): void {
            if (!config || !config.winSequences) {
                return;
            }

            const winConfig = config.winSequences[win.id];
            if (!winConfig) {
                return;
            }

            if (winConfig.featureType) {
                win.sequenceType = ASFWinSequenceType.FEATURE_TRIGGER;
            }

            this.processFreeSpinsConfiguration(winConfig, win, stage);
        }

        /**
         * Processes free spins configuration for the win sequence.
         * @param winConfig The win configuration.
         * @param win The win sequence to process.
         * @param stage The current game stage.
         */
        private processFreeSpinsConfiguration(winConfig: any, win: AnvilWinSequence, stage?: string): void {
            if (winConfig?.metaData?.freeSpinsAwarded === undefined) {
                return;
            }

            if (winConfig?.metaData?.freeSpinsAwarded[stage] !== undefined) {
                win.freeSpinsAwarded = parseInt(winConfig.metaData.freeSpinsAwarded[stage], 10);
            } else {
                win.freeSpinsAwarded = parseInt(winConfig.metaData.freeSpinsAwarded, 10);
            }

            if ((win.freeSpinsAwarded === 0) || isNaN(win.freeSpinsAwarded)) {
                win.freeSpinsAwarded = undefined;
            }

            if ((win.sequenceType === ASFWinSequenceType.FEATURE_TRIGGER) && !win.freeSpinsAwarded) {
                win.sequenceType = ASFWinSequenceType.IGNORE;
            }
        }

        /**
         * Processes basic win properties like payline, amount, and cascade information.
         * @param config The ASF configuration.
         * @param win The win sequence to process.
         * @param winData The original win data.
         * @param visArea The current visible area.
         */
        private processWinProperties(config: ASFConfiguration, win: AnvilWinSequence, winData: any, visArea: AnvilVisibleArea): void {
            win.positions = [];
            win.symbols = [];

            if (config.gameType === ASFGameType.LINES) {
                win.payline = parseInt(winData.attributes.line, 10);
            }

            win.winAmount = parseInt(winData.attributes.amount, 10);

            this.processCascadeProperties(config, win, winData, visArea);
        }

        /**
         * Processes cascade-specific properties for the win sequence.
         * @param config The ASF configuration.
         * @param win The win sequence to process.
         * @param winData The original win data.
         * @param visArea The current visible area.
         */
        private processCascadeProperties(config: ASFConfiguration, win: AnvilWinSequence, winData: any, visArea: AnvilVisibleArea): void {
            if (config.isCascadingReels) {
                win.cascadeRound = visArea.cascadeIndex;
                if (winData.attributes.ways !== undefined) {
                    win.numberOfWins = parseInt(winData.attributes.ways, 10);
                } else {
                    win.numberOfWins = 1;
                }
            } else {
                win.numberOfWins = 1;
            }
        }

        /**
         * Processes win positions and symbols.
         * @param config The ASF configuration.
         * @param win The win sequence to process.
         * @param winData The original win data.
         * @param visArea The current visible area.
         * @param parentVisArea The parent visible area for cascade games.
         */
        private processWinPositions(config: ASFConfiguration, win: AnvilWinSequence, winData: any, visArea: AnvilVisibleArea, parentVisArea?: AnvilVisibleArea): void {
            // TODO: Must define match positions by paylines
            const matches = StringUtilities.numberArray(winData.attributes.indexes, false);

            for (let match of matches) {
                const mappedPosition = config.mapTopLeftPosition(match);
                win.positions.push(mappedPosition);

                const symbols = this.getSymbolsForPosition(win, parentVisArea, visArea);
                win.symbols.push(symbols[mappedPosition]);
            }
        }

        /**
         * Gets the appropriate symbols array for the win sequence.
         * @param win The win sequence.
         * @param parentVisArea The parent visible area for cascade games.
         * @param visArea The current visible area.
         * @returns The symbols array to use.
         */
        private getSymbolsForPosition(win: AnvilWinSequence, parentVisArea?: AnvilVisibleArea, visArea?: AnvilVisibleArea): string[] {
            if (win.cascadeRound !== undefined && parentVisArea) {
                return Zen.ArrayUtilities.getClampedElement(parentVisArea.reelVisResults, win.cascadeRound).symbols;
            }
            return visArea.symbols;
        }

        /**
         * Processes free spins award for the win sequence.
         * @param win The win sequence to process.
         */
        private processFreeSpinsAward(win: AnvilWinSequence): void {
            if (win.freeSpinsAwarded !== undefined) {
                win.freeSpinsAwarded *= win.numberOfWins;
            }
        }
    }
}