/// <reference path="../../enums/symbolMatrixCalculatorCategories.ts" />

module Zen.Slots {

    /** A cascading delay calculator for grid-based symbol matrices. */
    export class SymbolMatrixAnimatorGridCascadingDelayCalculator extends BaseSubscribable implements ISymbolMatrixAnimatorCascadingDelayCalculator {

        /** The symbol matrix */
        protected _matrix: ISymbolMatrix;

        /** The name of this cascading delay calculator. */
        public name: string = SymbolMatrixCascadingDelayCalculatorTypes.GRID;

        /** Destroys this instance. */
        public destroy(): void {
            this._matrix = undefined;
            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixCascadingDelayCalculatorTypes.GRID;
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters to populate this instance from.
         */
        public applyParams( params: any ): void {
            this._matrix = params.matrix;
        }

        /**
         * Update routine.
         */
        public update( deltaTime: number ): void {
        }

        /**
         * Calculates the delay for each symbol matrix cell.
         * @param cells The cells to calculate the delays for.
         * @param phase The symbol matrix phase (e.g., release)
         * @returns The delays for each cell.
         */
        public calculateDelays( cells: ISymbolMatrixCell[], phase: string ): number[] {
            if ( cells.length === 0 ) {
                return [];
            }

            let spinModes = this._matrix.getModel<SymbolMatrixSpinModesModel>( SymbolMatrixModelTypes.MODES );
            let timing = Zen.DataManager.getValue<SymbolMatrixModeTimingConfig>( SymbolsData.TIMINGS, spinModes.mode ).getPhaseTimingConfig( phase );

            let symbolDelays: number[];
            if ( timing instanceof SortedSymbolCascadingTimingConfig ) {
                symbolDelays = this.calculateSortedSymbolDelays( cells, timing, phase );
            } else if ( timing instanceof SymbolGroupCascadingTimingConfig ) {
                symbolDelays = this.calculateSymbolGroupDelays( cells, timing, phase );
            } else {
                throw new Error( "Unhandled timing config type \"" + typeof timing + "\"." +
                    " Either implement handling for this config type in SymbolMatrixAnimatorGridCascadingDelayCalculator, or register" +
                    " a different cascading delay calculator." );
            }

            this.applyMaxPreferredTotalDelay( symbolDelays, timing );
            return symbolDelays;
        }

        /**
         * Returns the intermediate info needed to determine the specific value for a particular type of time.
         * The default behavior is to return undefined, which indicates that the corresponding time configured in the JSON
         * should always be just a simple number, and that's the number to use for the delay. Other delay calculators, possibly defined
         * in the game, can override this function to return an actual number to use instead, or a string key, which tells the delay
         * calculator to treat the time in the JSON as a Dictionary<number> and to use the key to get the number
         * from that dictionary. Typical use cases might be to have a "standard" delay, and an "anticipation" delay (or even multiple different
         * anticipation delays based on the number of scatter symbols so far), but the names of these keys are entirely up to the game.
         * The engine will never expect any particular key, and only the game config and the game code need to agree about them.
         * @param timeType The timeType, typically one of SymbolMatrixTimeTypes
         * @param cell The cell the delay is being calculated for
         * @param timing The timing config
         * @param phase The symbol matrix phase (e.g., release)
         * @returns A number, indicating the explicit delay; a string, indicating the key; or undefined, indicating to get the delay from the timing
         * config as an explicit number
         */
        protected getInfoForTimeType( timeType: string, cell: ISymbolMatrixCell, timing: BaseCascadingTimingConfig,
            phase: string ): number | string | undefined {
            return undefined;
        }

        /** 
         * Returns whether the delay between groups should be calculated relative to the last symbol of the previous group (as opposed to the first symbol of
         * the previous group).  The default behavior is to return whatever is configured in symbolsConfig.json.  Other delay calculators, possibly defined
         * in the game, can override this function to return a boolean based on the cell, the timing, and the phase.
         * @param cell The cell the delay is being calculated for
         * @param timing The timing config
         * @param phase The symbol matrix phase (e.g., release)
         * @returns Whether the delay between groups should be calculated relative to the last symbol of the previous group
         */
        protected shouldApplyDelayFromLastSymbolOfPreviousGroup( cell: ISymbolMatrixCell, timing: SymbolGroupCascadingTimingConfig, phase: string ): boolean {
            return timing.applyDelayFromLastSymbolOfPreviousGroup;
        }

        /** 
         * Returns the cell associated with the cellIndex.  Also, returns the arrayIndex within the cells array where the cell with the
         * provided cell index is located (this will be -1 when the cell is not in the cells array).
         * @param cells The cells array
         * @param matrix The symbol matrix
         * @param cellIndex The cell index to search for
         * @returns An object containing the corresponding cell and array index
         */
        protected static getCellAndArrayIndexFromCellIndex( cells: ISymbolMatrixCell[], matrix: ISymbolMatrix, cellIndex: number ) {
            let cell = matrix.getCellAt( cellIndex );
            let arrayIndex = cells.indexOf( cell );
            return { cell, arrayIndex };
        }

        /**
         * Returns delays, corresponding to the provided cells
         * This calls the private static calculateSymbolGroupDelaysImpl and provides necessary callbacks.
         * This abstraction was done so that the calculateSymbolGroupDelaysImpl method could be tested in isolation with test data,
         * without requiring configured symbol groups or a matrix.
         * @param cells The cells array
         * @param timing The timing config
         * @param phase The symbol matrix phase (e.g., release)
         * @returns An array of delays, corresponding to the provided cells
         */
        protected calculateSymbolGroupDelays( cells: ISymbolMatrixCell[], timing: SymbolGroupCascadingTimingConfig, phase: string ): number[] {
            let symbolGroups = Zen.DataManager.getValue<Dictionary<SymbolGroup[]>>( Zen.Slots.SymbolsData.SYMBOL_GROUPS )[timing.symbolGroupKey];
            if ( !Utilities.exists( symbolGroups ) ) {
                throw new Error( `No symbol groups configured for symbol group key "` + timing.symbolGroupKey + `"` );
            }

            return SymbolMatrixAnimatorGridCascadingDelayCalculator.calculateSymbolGroupDelaysImpl(
                ( cellIndex: number ) => {
                    return SymbolMatrixAnimatorGridCascadingDelayCalculator.getCellAndArrayIndexFromCellIndex( cells, this._matrix, cellIndex );
                },
                this.shouldApplyDelayFromLastSymbolOfPreviousGroup.bind( this ),
                this.getDelayForTimeType.bind( this ),
                timing, phase, symbolGroups );
        }

        private calculateSortedSymbolDelays( cells: ISymbolMatrixCell[], timing: SortedSymbolCascadingTimingConfig, phase: string ): number[] {

            // For each location, record the index of the cell if the cell is relevant for this delay calculation,
            // -1 otherwise.  Note that the index here is the index of the cell in the passed in array
            // (which is in an arbitrary order), not the "cell index" according to the matrix.
            let arrayIndices = this.create3dArray( this._matrix.size, -1 );
            let gridProjector = this._matrix.defaultProjector as SymbolMatrixGridProjector;
            for ( let i = 0; i < cells.length; ++i ) {
                let loc = gridProjector.unproject3d( cells[i].index );
                arrayIndices[loc.x][loc.y][loc.z] = i;
            }

            // The current cell location in the matrix, but the x, y, z coordinates are ordered in
            // loop priority order, not necessarily x, y, z order
            let location: number[] = [0, 0, 0];

            let cumulativeDelay = 0.0;
            let delays: number[] = new Array<number>( cells.length );

            let sortParams = new SymbolMatrixGridSortParams( timing.sortOrder, this._matrix.size );
            let loopParams = sortParams.loopParams;
            for ( location[0] = loopParams[0].start; location[0] !== loopParams[0].end; location[0] += loopParams[0].step ) {
                for ( location[1] = loopParams[1].start; location[1] !== loopParams[1].end; location[1] += loopParams[1].step ) {
                    for ( location[2] = loopParams[2].start; location[2] !== loopParams[2].end; location[2] += loopParams[2].step ) {
                        let x = location[sortParams.xLoopOrder];
                        let y = location[sortParams.yLoopOrder];
                        let z = location[sortParams.zLoopOrder];

                        let arrayIndex = arrayIndices[x][y][z];
                        if ( arrayIndex >= 0 ) {

                            // If this cell is relevant, set a delay for it, and bump the cumulative delay for the next relevant cell
                            delays[arrayIndex] = cumulativeDelay;
                            cumulativeDelay += this.getDelayForTimeType( SymbolMatrixTimeTypes.DELAY_BETWEEN_SORTED_SYMBOLS, cells[arrayIndex], timing, phase );
                        }
                    }
                }
            }

            return delays;
        }

        private static calculateSymbolGroupDelaysImpl(
            getCellAndArrayIndexFromCellIndex: ( cellIndex: number ) => {
                /** Cell */
                cell: ISymbolMatrixCell,
                /** Array Index */
                arrayIndex: number
            },
            shouldApplyDelayFromLastSymbolOfPreviousGroup: ( cell: ISymbolMatrixCell, timing: SymbolGroupCascadingTimingConfig, phase: string ) => boolean,
            getDelayForTimeType: ( timeType: string, cell: ISymbolMatrixCell, timing: SymbolGroupCascadingTimingConfig, phase: string ) => number,
            timing: SymbolGroupCascadingTimingConfig,
            phase: string,
            symbolGroups: SymbolGroup[] ): number[] {

            // Return value: The delays for each cell, ordered the same as the input cells array
            let delays: number[] = [];

            // This value represents the delay from the previous symbol group that's used as a relative starting point
            // when calculating the delays of the next symbol group.  This is updated after running through a symbol group,
            // and how it is updated depends on the various timing options.
            let delayPrevGroup = 0.0;

            let hasSeenAnyValidCell = false;

            // Was the previous cell in the current symbol group valid
            let wasPrevCellValid: boolean;

            // The delay of the previous cell in the current symbol group
            let delayPrevCell: number;

            // The delay of the first cell in the current symbol group
            let firstDelay: number;

            // The delay of the first valid cell in the current symbol group
            let firstValidDelay: number;

            // The delay of the last cell in the current symbol group
            let lastDelay: number;

            // The delay of the last valid cell in the current symbol group
            let lastValidDelay: number;

            for ( let groupIndex = 0; groupIndex < symbolGroups.length; ++groupIndex ) {
                let symbolGroup = symbolGroups[groupIndex];

                // Note: "Valid" below means that the cell is included in the cells that are animating as part of this
                // calculation.  If the cell is not "Valid", then it's treated as a "Gap".  How gaps are treated is
                // dependent on the various timing options.

                for ( let symbolIndex = 0; symbolIndex < symbolGroup.symbolIndices.length; ++symbolIndex ) {
                    let cellIndex = symbolGroup.symbolIndices[symbolIndex];
                    let { cell, arrayIndex } = getCellAndArrayIndexFromCellIndex( cellIndex );
                    let isCellValid = arrayIndex >= 0;
                    let isFirstGroup = groupIndex === 0;
                    let isFirstCell = symbolIndex === 0;
                    let isLastCell = symbolIndex === symbolGroup.symbolIndices.length - 1;

                    if ( isFirstCell ) {
                        if ( !isFirstGroup ) {

                            // If this is the first cell of a new group, update delayPrevGroup based on the available information,
                            // and according to the options in the timing config.
                            let prevGroupHadValidCell = ( lastValidDelay !== undefined );
                            if ( prevGroupHadValidCell !== ( firstValidDelay !== undefined ) ) {
                                throw new Error( "There should be a valid first delay if and only if there was a valid last delay" );
                            }

                            if ( shouldApplyDelayFromLastSymbolOfPreviousGroup( cell, timing, phase ) ) {
                                if ( prevGroupHadValidCell ) {
                                    delayPrevGroup = timing.ignoreGapsWithinSymbolGroup ? lastValidDelay : lastDelay;
                                } else {
                                    delayPrevGroup = timing.ignoreGapsBetweenSymbolGroups ? delayPrevGroup : lastDelay;
                                }
                            } else {
                                if ( timing.ignoreGapsBetweenSymbolGroups ) {
                                    delayPrevGroup = prevGroupHadValidCell ? firstDelay : delayPrevGroup;
                                } else {
                                    delayPrevGroup = firstDelay;
                                }
                            }
                        }

                        // Clear these values out from the previous group so they can be set based on the current group
                        wasPrevCellValid = undefined;
                        delayPrevCell = undefined;
                        firstDelay = undefined;
                        firstValidDelay = undefined;
                        lastDelay = undefined;
                        lastValidDelay = undefined;
                    }

                    // Calculate the delay for this cell
                    let delayCell: number;
                    if ( isFirstGroup && isFirstCell ) {
                        delayCell = 0;
                    } else {
                        if ( isFirstCell ) {
                            if ( hasSeenAnyValidCell || !timing.ignoreGapsBetweenSymbolGroups ) {
                                delayCell = delayPrevGroup + getDelayForTimeType( SymbolMatrixTimeTypes.DELAY_BETWEEN_SYMBOL_GROUPS, cell, timing, phase );
                            } else {
                                delayCell = delayPrevGroup;
                            }
                        } else {
                            if ( wasPrevCellValid || !timing.ignoreGapsWithinSymbolGroup ) {
                                delayCell = delayPrevCell + getDelayForTimeType( SymbolMatrixTimeTypes.DELAY_WITHIN_SYMBOL_GROUP, cell, timing, phase );
                            } else {
                                delayCell = delayPrevCell;
                            }
                        }
                    }

                    if ( isCellValid ) {
                        if ( !hasSeenAnyValidCell ) {

                            // If this is the very first valid cell, add on DELAY_BEFORE_FIRST_VALID_SYMBOL.
                            let firstValidSymbolDelay = getDelayForTimeType( SymbolMatrixTimeTypes.DELAY_BEFORE_FIRST_VALID_SYMBOL, cell, timing, phase );
                            delayCell += firstValidSymbolDelay;

                            // If the firstDelay for this group has already been set (it must've been for an invalid cell),
                            // also add DELAY_BEFORE_FIRST_VALID_SYMBOL to it.  The other three similar variables (firstValidDelay,
                            // lastDelay, lastValidDelay) will all indirectly get DELAY_BEFORE_FIRST_VALID_SYMBOL applied to them
                            // via assignment from delayCell below (either in this iteration or a later iteration within this same
                            // symbol group).  But, firstDelay has already been set for this group, and will not be updated again,
                            // so we need to adjust it here.  This ensures that delayPrevGroup correctly incorporates
                            // DELAY_BEFORE_FIRST_VALID_SYMBOL into it when it's updated at the end of the group.
                            if ( firstDelay !== undefined ) {
                                firstDelay += firstValidSymbolDelay;
                            }
                        }

                        // Record whether we've seen a valid cell.
                        hasSeenAnyValidCell = true;
                    }

                    // Update first and last delays
                    if ( isFirstCell ) {
                        firstDelay = delayCell;
                    }
                    if ( isCellValid && firstValidDelay === undefined ) {
                        firstValidDelay = delayCell;
                    }
                    if ( isLastCell ) {
                        lastDelay = delayCell;
                    }
                    if ( isCellValid ) {
                        lastValidDelay = delayCell;
                    }

                    // Remember details of this cell for the next cell
                    wasPrevCellValid = isCellValid;
                    delayPrevCell = delayCell;

                    // If the cell is valid, record the delay to return
                    if ( isCellValid ) {

                        delays[arrayIndex] = delayCell;
                    }
                }
            }

            return delays;
        }

        private getDelayForTimeType( timeType: string, cell: ISymbolMatrixCell, timing: BaseCascadingTimingConfig, phase: string ): number {
            // Check if turboSpin is enabled - if so, return 0 for all timing values
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;
            
            if ( isTurboSpin ) {
                return 0;
            }
            
            let info = this.getInfoForTimeType( timeType, cell, timing, phase );
            if ( typeof info === "number" ) {
                return info;
            } else {
                let timeConfig = timing.getTimeConfig( timeType );
                if ( !Utilities.exists( info ) ) {
                    if ( typeof timeConfig !== "number" ) {
                        throw new Error( `getDelayForTimeType: No context string or number provided for timing, but timing config itself is not a number. ` +
                            `timeType: ${timeType}, phase: ${phase}` );
                    }
                    return timeConfig as number;
                } else if ( typeof info === "string" ) {
                    let time = ( timeConfig as Dictionary<number> )[info];
                    if ( time === undefined ) {
                        throw new Error( `getDelayForTimeType: No configured time for context string "${info}". ` +
                            `timeType: ${timeType}, phase: ${phase}` );
                    }
                    return time;
                } else {
                    throw new Error( `getDelayForTimeType: "info" was neither a number nor a string nor undefined". ` +
                        `timeType: ${timeType}, phase: ${phase}` );
                }
            }
        }

        private create3dArray( size: Vector3, value: number ): number[][][] {
            let array: number[][][] = [];
            for ( let x = 0; x < size.x; x++ ) {
                let arrayX: number[][] = [];
                array.push( arrayX );
                for ( let y = 0; y < size.y; y++ ) {
                    let arrayY: number[] = [];
                    arrayX.push( arrayY );
                    for ( let z = 0; z < size.z; z++ ) {
                        arrayY.push( value );
                    }
                }
            }
            return array;
        }

        private applyMaxPreferredTotalDelay( symbolDelays: number[], timing: BaseCascadingTimingConfig ) {

            if ( !Utilities.exists( timing.maxPreferredTotalDelay ) ) {

                // No configured max preferred total delay, so early out with no changes
                return;
            }

            // Get the max actual total delay (the delay of the most delayed symbol)
            let maxActualTotalDelay = 0;
            symbolDelays.forEach( ( delay ) => maxActualTotalDelay = Math.max( maxActualTotalDelay, delay ) );

            let totalOverrage = maxActualTotalDelay - timing.maxPreferredTotalDelay;
            if ( totalOverrage <= 0.0 ) {

                // The most delayed symbol does not exceed the max preferred total delay, so early out with
                // no changes
                return;
            }

            // The symbolDelays array is in a not necessarily chronological order, so create a new array that tracks the original indices
            // so they can be retrieved after sorting them in chronological order
            let delayInfos = symbolDelays.map( ( totalDelay, originalIndex ) => ( { totalDelay, deltaDelay: Number.NaN, originalIndex } ) );

            // Sort the delay infos by the total delay, so they are in chronological order
            delayInfos.sort( ( a, b ) => ( a.totalDelay - b.totalDelay ) );

            // Compute the delta delays (the delay from one symbol to the next)
            delayInfos[0].deltaDelay = delayInfos[0].totalDelay;
            for ( let i = 1; i < delayInfos.length; ++i ) {
                delayInfos[i].deltaDelay = delayInfos[i].totalDelay - delayInfos[i - 1].totalDelay;
            }

            // Compute the available overrage (the sum of the overrages of the delta delays that are greater than the threshold),
            // and record which delays those are
            let totalOverrageAvailableForReduction = 0;
            let delayInfoIndicesWithAvailableOverrage: number[] = [];
            for ( let i = 0; i < delayInfos.length; ++i ) {
                let availableOverrage = delayInfos[i].deltaDelay - timing.thresholdDelayForMaxPreferredTotalDelayCompliance;
                if ( availableOverrage > 0.0 ) {
                    totalOverrageAvailableForReduction += availableOverrage;
                    delayInfoIndicesWithAvailableOverrage.push( i );
                }
            }

            if ( totalOverrageAvailableForReduction === 0.0 ) {

                // No available overrage, early out with no changes
                return;
            }

            // Compute what portion of the available overrage should be removed
            let portionOfAvailableOverrageToRemove = NumberUtilities.clamp( totalOverrage / totalOverrageAvailableForReduction, 0.0, 1.0 );

            // For each delay with available overrage...
            for ( let delayInfoIndex of delayInfoIndicesWithAvailableOverrage ) {

                // Remove its share of the total available overrage
                let availableOverrage = delayInfos[delayInfoIndex].deltaDelay - timing.thresholdDelayForMaxPreferredTotalDelayCompliance;
                delayInfos[delayInfoIndex].deltaDelay -= availableOverrage * portionOfAvailableOverrageToRemove;
            }

            // Reconstruct the array of total delays from the original indices and the modified delta delays
            let cumulativeDelay = 0;
            for ( let delayInfo of delayInfos ) {
                cumulativeDelay += delayInfo.deltaDelay;
                symbolDelays[delayInfo.originalIndex] = cumulativeDelay;
            }
        }

        /* DEBUG_START */
        /** This exposes the static and otherwise private calculateSymbolGroupDelaysImpl method so that it can be tested. */
        public static getCalculateSymbolGroupDelaysImplMethodToTest() {
            return this.calculateSymbolGroupDelaysImpl;
        }
        /* DEBUG_END */
    }

    // Auto-register this factory product.
}