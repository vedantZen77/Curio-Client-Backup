module Zen.Slots {
    /**
     * This class holds the anticipation results for a given context
     * and the support methods for these results.
     */
    export class AnticipationAnalysisForContext {
        /**
         * The anticipation context for this analysis
         */
        protected readonly _anticipationContext: AnticipationContext;

        /**
         * The slot evaluation configuration for this analysis
         */
        protected readonly _evalConfig: SlotEvaluationConfiguration;

        /**
         * The symbol indices for the analysis.
         */
        protected _symbolIndicesToEvaluate: number[];

        /**
         * Symbols involved in the anticipation
         */
        protected _symbolAnticipationStates: Dictionary<string[][]>;

        /**
         * The count of the symbols in the anticipation
         */
        protected _totalMatchingCounts: Dictionary<Dictionary<number>> = {};

        /**
         * The resulting anticipation states for this context.
         */
        protected _states: Dictionary<string[]> = {};

        /**
         * Create the anticipation result object
         * @param anticipationContext The anticipation context for analysis.
         * @param evalConfig The slot evaluation configuration.
         */
        public constructor( anticipationContext: AnticipationContext, evalConfig: SlotEvaluationConfiguration ) {
            this._anticipationContext = anticipationContext;
            this._evalConfig = evalConfig;

            this.setupSymbolIndicesToEvaluate();
        }

        /**
         * Getter for the anticipation context.
         * 
         * Used only to check if the conditions are met
         * for a specific analysis.
         */
        public get anticipationContext() {
            return this._anticipationContext;
        }

        /**
         * Get the resulting states for this analysis
         */
        public get states() {
            return this._states;
        }

        /**
         * Get the total matching counts for this analysis.
         */
        public get totalMatchingCounts(): Dictionary<Dictionary<number>> {
            return this._totalMatchingCounts;
        }

        /**
         * Get the symbol anticipation states.
         */
        public get symbolAnticipationStates(): Dictionary<string[][]> {
            return this._symbolAnticipationStates;
        }

        /**
         * Set the symbol anticipation states.
         */
        public set symbolAnticipationStates( value: Dictionary<string[][]> ) {
            this._symbolAnticipationStates = value;
        }

        /**
         * Get a subset of the symbol list.
         * Even though this method does not manipulate any state 
         * of this object, this functionality is useful to objects
         * that contain this object
         * @param symbolList the full symbol list.
         * @param indices the indices for the resulting subset of symbols
         */
        public getSymbolSubset( symbolList: string[], indices: number[] ): string[] {
            let result: string[] = [];
            for ( const position of indices ) {
                result.push( symbolList[position] );
            }
            return result;
        }

        /**
         * Gets the symbol list from the anticipation context
         * Return the symbol list from the spinResults unless
         * the anticipation context has an override for the list.
         */
        public getSymbolListFromContext(): string[] {
            return ( this._anticipationContext.symbolListOverride ?? this._anticipationContext.spinResult.reelState.symbolList );
        }

        /**
         * Get the symbol groups for anticipation.
         * @param symbolGroupsToEvaluate list to filter the groups
         */
        public getSymbolGroups( symbolGroupsToEvaluate?: string[] ): SymbolGroup[] {
            let symbolGroups: SymbolGroup[];

            const evalGroup: SymbolEvaluationGroupConfiguration = this._evalConfig.groups[this._anticipationContext.group];

            // If there are symbol groups passed in, use those groups.
            // otherwise use the groups defined in the evalGroup
            if ( Zen.Utilities.exists( symbolGroupsToEvaluate ) ) {
                symbolGroups = [];
                for ( const id of symbolGroupsToEvaluate ) {
                    symbolGroups.push( evalGroup.symbolGroupMap[id] );
                }
            } else {
                symbolGroups = evalGroup.symbolGroups.slice();
            }

            // Populate the symbol anticipation states with the full size of all the groups, before filtering it.
            this.populateSymbolAnticipationStateContainer( evalGroup.symbolGroups );

            // Trim the symbol groups if there is a filter.
            if ( Utilities.existsAny( this._symbolIndicesToEvaluate ) ) {
                // Clone the array so the original references are not modified
                symbolGroups = ArrayUtilities.clone( symbolGroups );

                // Filter the symbol indices to the passed cell indices
                for ( const group of symbolGroups ) {
                    group.symbolIndices = ArrayUtilities.sliceByIndices( group.symbolIndices, this._symbolIndicesToEvaluate );
                }
            }

            return symbolGroups;
        }

        /**
         * Scans the reel vis groups to ensure all instances of the given symbols are aligned across the reels
         * @param definitionSymbols symbols to check
         * @param alignmentSymbolGroups use these groups to check if defined.
         * @param symbolGroupsToEvaluate use these group if defined and alignmentSymbolGroups is not defined
         */
        public analyzeReelAlignment( definitionSymbols: string[], alignmentSymbolGroups?: string[], symbolGroupsToEvaluate?: string[] ): void {
            let symbolGroups: SymbolGroup[];

            // If we have special symbol groups for the alignment check, use those
            if ( Utilities.exists( alignmentSymbolGroups ) ) {
                symbolGroups = [];
                const evalGroup: SymbolEvaluationGroupConfiguration = this._evalConfig.groups[this._anticipationContext.group];

                // The definition has these configured as only indices, so pull the actual symbol groups at those indices from the eval config.
                for ( const id of alignmentSymbolGroups ) {
                    symbolGroups.push( evalGroup.symbolGroupMap[id] );
                }
            } else { // Otherwise, get the symbol group for the other analyses
                symbolGroups = this.getSymbolGroups( symbolGroupsToEvaluate );
            }

            let previousFirstInstance: number;
            let previousLastInstance: number;
            let alignmentBroken: boolean = false;
            for ( const symbolGroup of symbolGroups ) {
                // If anticipation is broken by misalignment, shut it off
                if ( alignmentBroken ) {
                    delete this._states[symbolGroup.name];
                    continue;
                }

                // Get the symbols from the group we're checking
                const symbolList = this.getSymbolListFromContext();
                const symbols = this.getSymbolSubset( symbolList, symbolGroup.symbolIndices );

                let firstInstance: number;
                let lastInstance: number;
                // Check each symbol to see if it's one we're looking for and save the indices
                for ( let index = 0; index < symbols.length; index++ ) {
                    const symbol = symbols[index];
                    if ( definitionSymbols.indexOf( symbol ) >= 0 ) {
                        // If firstInstance isn't set yet, use this, but always use the latest for lastInstance
                        firstInstance = firstInstance || index;
                        lastInstance = index;
                    }
                }

                // Skip if this is the first reel being checked
                if ( Utilities.exists( previousFirstInstance ) ) {
                    // Ensure the first and last instance of the target symbol is aligned with that of the previous reel
                    if ( firstInstance !== previousFirstInstance || lastInstance !== previousLastInstance ) {
                        alignmentBroken = true;
                    }
                }
                // Save these indices for the next group
                previousFirstInstance = firstInstance;
                previousLastInstance = lastInstance;
            }
        }

        /**
         * See IScatterCounts for an explanation of what this method returns
         */
        public getScatterCounts( definitionSymbols: string[], definitionId: string, symbolGroups: SymbolGroup[] ): IScatterCounts {
            const symbolLists = this.getSymbolLists();

            let symbolCountsPerGroupPreInsert: number[] = [];
            let symbolCountsPerGroupJustInsert: number[] = [];
            let cumulativeSymbolCountsPerGroupPostInsert: number[] = [];
            let cumulativeGroupCountsPerGroupPostInsert: number[] = [];

            let cumulativeSymbolCount = 0;
            let groupsContainingAtLeastOneSymbol: number[] = [];

            // First pass is pre-insert, second pass is just the insert
            for ( let pass = 0; pass < 2; ++pass ) {
                let symbolList: string[];
                let symbolCounts: number[];
                if ( pass === 0 ) {
                    symbolList = symbolLists.symbolListPreInsert;
                    symbolCounts = symbolCountsPerGroupPreInsert;
                } else {
                    symbolList = symbolLists.symbolListJustInsert;
                    symbolCounts = symbolCountsPerGroupJustInsert;
                }

                for ( let groupIndex = 0; groupIndex < symbolGroups.length; ++groupIndex ) {
                    symbolCounts[groupIndex] = 0;
                    let groupName: string = symbolGroups[groupIndex].name;

                    if ( symbolList !== undefined ) {
                        let groupSymbols = this.getSymbolSubset( symbolList, symbolGroups[groupIndex].symbolIndices );

                        for ( let index = 0; index < groupSymbols.length; index++ ) {
                            const sym = groupSymbols[index];

                            if ( definitionSymbols.indexOf( sym ) >= 0 ) {
                                ++symbolCounts[groupIndex];
                                ++cumulativeSymbolCount;

                                // If we're evaluating a subset of this reel, map this index to the symbol index. Otherwise this index is correct.
                                let reelSymbolIndex: number = ( Utilities.exists( this._anticipationContext.symbolIndicesToEvaluate ) ?
                                    this._anticipationContext.symbolIndicesToEvaluate[index] :
                                    index );

                                // Assume this contributing symbol will be part of the anticipation. We will remove it if anticipation doesn't pass conditions.
                                if ( this._symbolAnticipationStates[groupName][reelSymbolIndex].indexOf( definitionId ) === -1 ) {
                                    this._symbolAnticipationStates[groupName][reelSymbolIndex].push( definitionId );
                                }

                            }
                        }
                    }

                    if ( symbolCounts[groupIndex] > 0 ) {
                        if ( groupsContainingAtLeastOneSymbol.indexOf( groupIndex ) < 0 ) {
                            groupsContainingAtLeastOneSymbol.push( groupIndex );
                        }
                    }

                    cumulativeSymbolCountsPerGroupPostInsert[groupIndex] = cumulativeSymbolCount;
                    cumulativeGroupCountsPerGroupPostInsert[groupIndex] = groupsContainingAtLeastOneSymbol.length;
                }
            }

            let counts = {
                symbolCountsPerGroupPreInsert, symbolCountsPerGroupJustInsert,
                cumulativeSymbolCountsPerGroupPostInsert, cumulativeGroupCountsPerGroupPostInsert
            };
            return counts;
        }

        /**
         * Removes the given anticipation from the symbol anticipation states in specified groups.
         * @param symbolGroups The symbol groups involved
         * @param definitionId The anticipation id to remove
         */
        public clearSymbolAnticipationForGroups( symbolGroups: SymbolGroup[], definitionId: string ): void {
            for ( const symbolGroup of symbolGroups ) {
                let states = this._symbolAnticipationStates[symbolGroup.name];
                for ( const symbolStates of states ) {
                    // If this symbol has the anticipation state in it, then remove it.
                    let foundIndex: number = symbolStates.indexOf( definitionId );
                    if ( foundIndex >= 0 ) {
                        symbolStates.splice( foundIndex, 1 );
                    }
                }
            }
        }

        /**
         * get the paylines from the evaluation configuration
         */
        public getPaylinesFromEvalConfig(): number[][] {
            const group: string = this.anticipationContext.group;
            return this._evalConfig.groups[group].paylines;
        }

        /**
         * Remove the specified anticipation from the matching counts
         * @param id anticipation id to remove
         */
        public removeIdFromMatchingCounts( id: string ): void {
            if ( Utilities.exists( this._totalMatchingCounts ) ) {
                delete this._totalMatchingCounts[id];
            }
        }

        /**
         * Clear any symbol anticipation states if their containing reel does not have that state.
         */
        public clearInvalidSymbolAnticipationStates(): void {

            // Ensure there are anticipation states for this spin, or else clear the symbol states.
            if ( !Utilities.exists( this._states ) ) {
                this._symbolAnticipationStates = undefined;
            }

            // If there are no symbol states, bail out.
            if ( !Utilities.exists( this._symbolAnticipationStates ) ) {
                return;
            }

            // Get all the groups of symbols
            let groupKeys: string[] = this.getGroupNamesFromAnticipationStates();

            // Loop through the groups from the back and remove symbol anticipation states beyond where the reels have stopped anticipating for each state.
            let anticipationsActive: string[] = [];
            for ( let groupIndex = groupKeys.length - 1; groupIndex >= 0; groupIndex-- ) {
                const groupName: string = groupKeys[groupIndex];
                const group: string[][] = this._symbolAnticipationStates[groupName];

                // Add any new anticipations on this reel to the active anticipations.
                if ( this._states.hasOwnProperty( groupName ) ) {

                    // Add all anticipations on this group to the list of the active anticipations. All reels leading up to this one are considered to be 
                    // involved in these anticipation states. Ensure there are no dupes added.
                    anticipationsActive = anticipationsActive.concat( this._states[groupName] );
                    anticipationsActive = ArrayUtilities.removeDuplicates( anticipationsActive );
                }

                // For each symbol in the group, keep only the anticipation states which match the active anticipations on the reels.
                for ( let symbolIndex = 0; symbolIndex < group.length; symbolIndex++ ) {
                    group[symbolIndex] = ArrayUtilities.intersection( group[symbolIndex], anticipationsActive );
                }

                // Keep the filtered states.
                this._symbolAnticipationStates[groupName] = group;
            }
        }

        /**
         * Add counts to the results
         * @param id the anticipation id for the count
         * @param group the symbol group for the count
         * @param count the count for the symbols
         */
        public addSymbolCountToTotalMatchingCount( id: string, group: string, count: number ): void {
            let matchingCounts: Dictionary<number> = this._totalMatchingCounts[id] || {};
            matchingCounts[group] = count;
            this._totalMatchingCounts[id] = matchingCounts;
        }

        /**
         * Add anticipation id to the anticipation states if it
         * is not already there
         * @param group the symbol group name
         * @param index the index for the group
         * @param id the anticipation id to add
         */
        public addAnticipationIdToSymbolStatesIfNotExisis( group: string, index: number, id: string ): void {
            if ( this._symbolAnticipationStates[group][index].indexOf( id ) === -1 ) {
                this._symbolAnticipationStates[group][index].push( id );
            }
        }

        /**
         * Add anticipation id to the anticipation states
         * TODO: can the anticipation id be in a group/index multiple times?
         *       if not then this should go away and use 
         *       addAnticipationIdToSymbolStatesIfNotExisis
         * @param group the symbol group name
         * @param index the index for the group
         * @param id the anticipation id to add
         */
        public addAnticipationIdToSymbolStates( group: string, index: number, id: string ): void {
            this._symbolAnticipationStates[group][index].push( id );
        }

        /**
         * Add the anticipation id to the resulting state array
         * @param group the symbol group
         * @param id the anticipation id
         */
        public addAnticipationIdToStates( group: string, id: string ): void {
            this._states[group] = this._states[group] || [];

            if ( this._states[group].indexOf( id ) < 0 ) {
                this._states[group].push( id );
            }
        }

        /**
         * Get the symbol for the specified index from the 
         * spin result of the anticipation context.
         * @param index the index of the symbol to retrieve
         */
        public getSpinResultSymbolForIndexFromContext( index: number ): string {
            return this._anticipationContext.spinResult.reelState.symbolList[index];
        }

        /**
         * Get the landed symbol group indices from the
         * anticipation context.
         */
        public getLandedSymbolGroupIndices(): number[] {
            return this._anticipationContext.alreadyLandedSymbolGroupIndices;
        }

        /**
         * Determine if a group had landed or not.
         * @param groupIndex the index of the group to check
         */
        public hasGroupLanded( groupIndex: number ): boolean {
            return ( ( this._anticipationContext.alreadyLandedSymbolGroupIndices ) &&
                ( this._anticipationContext.alreadyLandedSymbolGroupIndices.indexOf( groupIndex ) >= 0 ) );
        }

        /**
         * Get the counts for a specified anticipation id.
         * @param id the anticipation id to get the counts for.
         */

        public getMatchingCountsForAnticipation( id: string ): Dictionary<number> {
            return this._totalMatchingCounts[id];
        }

        /**
         * Set the anticipation id for the specified group.
         * @param symbolGroupName the group to add the anticipation id to
         * @param id the anticipation id
         */
        public setStateForGroup( symbolGroupName: string, id: string ): void {
            this._states[symbolGroupName] = this._states[symbolGroupName] || [];
            if ( this._states[symbolGroupName].indexOf( id ) < 0 ) {
                this._states[symbolGroupName].push( id );
            }
        }

        /**
         * Get the group names from the anticipation states.
         */
        public getGroupNamesFromAnticipationStates(): string[] {
            return Object.keys( this._symbolAnticipationStates );
        }

        /**
         * Set up the indices to evaluate from the context.
         */
        protected setupSymbolIndicesToEvaluate(): void {
            this._symbolIndicesToEvaluate = this._anticipationContext.symbolIndicesToEvaluate;

            // If the context has any indices, sort them and remove any duplicates.
            if ( Utilities.existsAny( this._symbolIndicesToEvaluate ) ) {
                this._symbolIndicesToEvaluate.sort( ( a, b ) => a - b );

                this._symbolIndicesToEvaluate = ArrayUtilities.removeDuplicates( this._symbolIndicesToEvaluate );
            }
        }

        /**
         * set up the anticipation states from the passed in group list
         * @param evalGroupSymbols the symbols to initialize the anticipation state
         */
        protected populateSymbolAnticipationStateContainer( evalGroupSymbols: SymbolGroup[] ): void {
            // Create an empty dictionary if one doesn't exists
            if ( !Utilities.exists( this._symbolAnticipationStates ) ) {
                this._symbolAnticipationStates = {};
            }

            // Add an entry to the dictionary if any of the symbol groups does not have
            // an entry
            for ( const group of evalGroupSymbols ) {
                if ( !Utilities.existsAny( this._symbolAnticipationStates[group.name] ) ) {
                    this._symbolAnticipationStates[group.name] = [];

                    // create an empty array for each symbol cell
                    for ( const index of group.symbolIndices ) {
                        this._symbolAnticipationStates[group.name].push( [] );
                    }
                }
            }
        }

        /**
         * See ISymbolLists for an explanation of what this method returns
         */
        protected getSymbolLists(): ISymbolLists {
            let symbolListPreInsert: string[];
            let symbolListJustInsert: string[];

            if ( Utilities.exists( this._anticipationContext.cascadeIndex ) ) {
                const cascade = this._anticipationContext.spinResult.cascades[this._anticipationContext.cascadeIndex];

                // For the pre insert list, start at the start state
                symbolListPreInsert = cascade.startState.slice();
                for ( let key of Object.keys( cascade.cascadePositions ) ) {
                    // Apply the cascades since we want the state just before the insert
                    const startPosition = Number( key );
                    const endPosition = cascade.cascadePositions[startPosition];
                    symbolListPreInsert[endPosition] = cascade.startState[startPosition];
                }

                // For the just insert list, start at the end state
                symbolListJustInsert = cascade.endState.slice();
                for ( let index = 0; index < cascade.endState.length; index++ ) {
                    // If the symbol is being inserted, remove it from the pre insert list.
                    // Otherwise remove it from the just insert list.
                    if ( Utilities.exists( cascade.addedSymbols[index] ) ) {
                        symbolListPreInsert[index] = undefined;
                    } else {
                        symbolListJustInsert[index] = undefined;
                    }
                }
            } else {
                // Initial reel stop, so the pre insert list is undefined, and the just insert
                // list is simply the reel state or the provided symbol list override.
                symbolListPreInsert = undefined;
                symbolListJustInsert = this.getSymbolListFromContext();
            }

            return { symbolListPreInsert, symbolListJustInsert };
        }
    }
}