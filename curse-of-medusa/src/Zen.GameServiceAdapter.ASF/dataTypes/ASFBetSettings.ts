/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../enums/ASFCollections.ts" />
/// <reference path="ASFBet.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of bet settings parsed from an ASF packet
     */
    export class ASFBetSettings implements IASFDataContainer {

        /**
         * The server response's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.BET_SETTINGS;

        /**
         * The current bet settings
         */
        public bet: ASFBet;

        /**
         * The original bet from the packet.  Will not be changed if the user changes the bet
         */
        public originalBet: ASFBet;

        /**
         * The minimum number of coins per line
         */
        public minCoins: number;

        /**
         * The maximum number of coins per line
         */
        public maxCoins: number;

        /**
         * An array of valid coin sizes (in cents)
         */
        public validCoinSizes: number[];

        /**
         * The slot bet method (unsure how this is interpreted; all we know is that it's a number)
         */
        public slotBetMethod: number;

        /**
         * Array of valid bet sizes, sorted
         * NOTE: these do not get updated with side bet or purchase options information.
         * Prefer to access through DataManager Zen.Slots.BetData.BET_VALUES 
         */
        public betValues: ASFBet[];

        /**
         * Subset of valid bet sizes used by the UI, sorted
         */
        public betValuesUI: ASFBet[];

        /**
         * The last known wager
         */
        public lastKnownWager: number;

        /**
         * Parses the bet settings.
         * @param config        The ASF configuration.
         * @param packetData    The raw packet data.
         * @param priorSettings The previous bet settings
         */
        public parse(config: ASFConfiguration, packetData: any, priorSettings?: ASFBetSettings): void {
            this.bet = new ASFBet();
            this.bet.coinSize = parseInt(packetData.attributes.chipSize, 10);
            this.bet.numCoins = parseInt(packetData.attributes.numChips, 10);

            // Add debug logging
            // console.log("[DEBUG] ASFBetSettings.parse - chipSize:", packetData.attributes.chipSize);
            // console.log("[DEBUG] ASFBetSettings.parse - numChips:", packetData.attributes.numChips);
            // console.log("[DEBUG] ASFBetSettings.parse - calculated betSize:", this.bet.betSize);

            if (config.gameType === ASFGameType.LINES) {
                this.bet.paylines = config.paylines;
            }
            this.bet.paylineCost = config.paylineCost;

            // These are only provided during a refresh packet, so if we already have them use them.
            if (priorSettings !== undefined) {
                this.minCoins = priorSettings.minCoins;
                this.maxCoins = priorSettings.maxCoins;
                this.validCoinSizes = priorSettings.validCoinSizes;
                this.slotBetMethod = priorSettings.slotBetMethod;
            } else {
                this.minCoins = parseInt(packetData.attributes.minChips, 10);
                this.maxCoins = parseInt(packetData.attributes.maxChips, 10);
                if (this.minCoins > this.maxCoins) {
                    throw new Error("ASFBetSettings : minCoins (" + String(this.minCoins) + ") greater than maxCoins (" + String(this.maxCoins) + ")");
                }

                this.validCoinSizes = StringUtilities.numberArray(packetData.attributes.validChips);
                if ((this.validCoinSizes === undefined) || (this.validCoinSizes.length === 0)) {
                    throw new Error("ASFBetSettings : no valid coin sizes");
                }

                this.slotBetMethod = parseInt(packetData.attributes.slotBetMethod, 10);

                this.lastKnownWager = this.bet.betSize;
            }

            if (packetData.attributes.betList !== undefined) {
                this.buildBetArrayFromValues(packetData.attributes.betList);
            }
            else {
                this.buildBetArray(config);
            }
        }

        /**
         * Find a bet definition based on the value
         * @param betSize The bet size to look for
         * @param getNearest If TRUE, returns the "nearest" bet settings to the bet size
         */
        public findBetByValue(betSize: number, sideBet: number, getNearest: boolean): ASFBet {
            let foundBet: ASFBet;

            if (this.betValues) {
                let nearestBet: ASFBet;

                for (let compareBet of this.betValues) {
                    if (compareBet.betSize + sideBet === betSize) {
                        foundBet = compareBet.clone();
                        foundBet.sideBet = sideBet;
                        break;
                    }

                    if (compareBet.betSize + sideBet > betSize) {
                        break;
                    }

                    nearestBet = compareBet.clone();
                    nearestBet.sideBet = sideBet;
                }

                if (!Utilities.exists(foundBet) && getNearest) {
                    if (!nearestBet) {
                        nearestBet = this.betValues[0];
                    }

                    foundBet = nearestBet.clone();
                    foundBet.sideBet = sideBet;
                }
            }

            return foundBet;
        }

        /**
         * Builds the array of bet values
         * @param config The service configuration
         */
        protected buildBetArray(config: ASFConfiguration): void {
            let coinArray: number[] = [];
            let coinMap: NumericDictionary<ASFBet> = {};

            for (let numCoins = this.minCoins; numCoins <= this.maxCoins; numCoins++) {
                for (let coinSize of this.validCoinSizes) {
                    let bet = new ASFBet();
                    bet.coinSize = coinSize;
                    bet.numCoins = numCoins;
                    bet.paylines = this.bet.paylines;
                    bet.paylineCost = this.bet.paylineCost;
                    if (coinMap[bet.betSize] === undefined) {
                        coinArray.push(bet.betSize);
                    }
                    coinMap[bet.betSize] = bet;
                }
            }

            if (coinArray.length === 0) {
                throw new Error("ASFBetSettings : No valid bet amounts using bet model provided");
            }

            coinArray.sort((a, b) => (a - b));

            this.betValues = [];
            for (let betSize of coinArray) {
                this.betValues.push(coinMap[betSize]);
            }

            if (config.numberOfBetOptions !== undefined) {
                this.betValuesUI = this.pickBetValuesWithEnds(this.betValues, config.numberOfBetOptions, true);
            } else {
                this.betValuesUI = this.betValues.slice();
            }
        }

        private buildBetArrayFromValues(betList: number[]): void {
            this.betValues = [];
            for (let betValue of betList) {
                let bet = new ASFBet();
                bet.coinSize = this.validCoinSizes[0];
                bet.numCoins = (betValue / bet.coinSize / this.bet.paylineCost);
                bet.paylines = this.bet.paylines;
                bet.paylineCost = this.bet.paylineCost;
                this.betValues.push(bet);
            }

            this.betValues.sort((a, b) => (a.betSize - b.betSize));
            this.betValuesUI = this.betValues.slice();
        }

        /**
         * The following was provided by the Math group... Comments are as they provided them because, quite honestly,
         * I don't know how all this works.
         *
         * Devs wouldn't be caught dead using the word "mathemagical", and yet here we are... - DF
         */

        /**
         * Selects up to indicated count of options whose values are spaced in even multiples between low and high.
         * @param values the bet options as keys and a heuristic value to help with selection
         * @param maxCount how many values to select ideally
         * @param lowValue the heuristic value of the smaller endpoint (for a bet option not included)
         * @param highValue the heuristic value of the larger endpoint (for a bet option not included)
         */
        private pickBestBetValues(values: NumericDictionary<number>, maxCount: number, lowValue: number, highValue: number): number[] {
            if ((maxCount <= 0) || (Object.keys(values).length === 0)) {
                return [];
            }

            let result: number[] = [];

            if (Object.keys(values).length <= maxCount) {
                for (let key of Object.keys(values)) {
                    result.push(Number(key));
                }
                return result;
            }

            let bestValue: number;
            let bestStep: number;
            let bestDiff: number;
            let increment: number = (highValue - lowValue) / (maxCount + 1);
            for (let i = 1; i <= maxCount; i++) {
                let target = (lowValue + (i * increment));
                for (let key of Object.keys(values)) {
                    const skewedValue: number = values[Number(key)];

                    let diff: number = Math.abs(target - skewedValue);
                    if ((bestDiff === undefined) || (diff < bestDiff)) {
                        bestDiff = diff;
                        bestValue = Number(key);
                        bestStep = i;
                    }
                }
            }

            let aboveSet: NumericDictionary<number> = {};
            let belowSet: NumericDictionary<number> = {};
            for (let checkValue of Object.keys(values)) {
                const numValue: number = Number(checkValue);
                if (numValue > bestValue) {
                    aboveSet[numValue] = values[numValue];
                } else if (numValue < bestValue) {
                    belowSet[numValue] = values[numValue];
                }
            }

            bestStep = Math.max((maxCount - Object.keys(aboveSet).length), bestStep);
            bestStep = Math.min((Object.keys(belowSet).length + 1), bestStep);

            const belowResult: number[] = this.pickBestBetValues(belowSet, bestStep - 1, lowValue, values[bestValue]);
            const aboveResult: number[] = this.pickBestBetValues(aboveSet, maxCount - bestStep, values[bestValue], highValue);

            result = result.concat(belowResult);
            result = result.concat([bestValue]);
            result = result.concat(aboveResult);

            result.sort((a, b) => (a - b));

            return result;
        }

        /**
         * Mathemagical heuristic to transform multiples into linear differences.
         * @param value the bet option for which a heuristic is needed
         * @param maximum log2 of max bet
         */
        private calculateSkewLog(value: number, maximum: number): number {
            return Math.sin((1 + (Math.log(value) * Math.LOG2E) / maximum) * (Math.PI / 6));
        }

        /**
         * Selects up to indicated count of options spaced in even multiplies between either endpoint.
         * @param values the available bet options to select from
         * @param maxCount how many values to select ideally
         * @param addMaxBet whether to the greatest option should be included under normal conditions
         */
        private pickBetValuesWithEnds(values: ASFBet[], maxCount: number, addMaxBet?: boolean): ASFBet[] {
            if ((maxCount === 0) || (values.length === 0)) {
                return undefined;
            }

            if (values.length === 1) {
                return values.slice();
            }

            values = values.slice();
            values.sort((a, b) => (a.betSize - b.betSize));

            let smallestBet: number = values[0].betSize;

            let resultList: number[] = [];
            resultList.push(values[0].betSize);

            if (maxCount > 1) {
                let largestBet = values[values.length - 1].betSize;

                let skewMax: number = (Math.log(largestBet) * Math.LOG2E);
                let lowValue: number = this.calculateSkewLog(smallestBet, skewMax);
                let highValue: number = this.calculateSkewLog(largestBet, skewMax);

                let skewOptions: NumericDictionary<number> = {};
                for (let checkValue of values) {
                    if ((smallestBet < checkValue.betSize) && (checkValue.betSize < largestBet)) {
                        skewOptions[checkValue.betSize] = this.calculateSkewLog(checkValue.betSize, skewMax);
                    }
                }

                if (addMaxBet === true) {
                    let bestList: number[] = this.pickBestBetValues(skewOptions, maxCount - 2, lowValue, highValue);
                    resultList = resultList.concat(bestList);
                    resultList.push(largestBet);
                } else {
                    let bestList: number[] = this.pickBestBetValues(skewOptions, maxCount - 1, lowValue, highValue);
                    resultList = resultList.concat(bestList);
                    if (resultList.length < maxCount) {
                        resultList.push(largestBet);
                    }
                }
            }

            let valueDict: NumericDictionary<ASFBet> = {};
            for (let checkBet of values) {
                valueDict[checkBet.betSize] = checkBet;
            }

            let betValues: ASFBet[] = [];
            for (let bet of resultList) {
                betValues.push(valueDict[bet]);
            }

            betValues.sort((a, b) => (a.betSize - b.betSize));

            return betValues;
        }
    }
}