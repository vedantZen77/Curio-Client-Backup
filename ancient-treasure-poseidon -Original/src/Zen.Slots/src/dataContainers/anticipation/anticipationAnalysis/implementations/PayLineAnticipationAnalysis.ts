/// <reference path="../BaseAnticipationAnalysis.ts"/>
/// <reference path="../../../../enums/anticipation/anticipationType.ts"/>

module Zen.Slots {
    /**
     * Class for payline anticipation analysis
     */
    export class PayLineAnticipationAnalysis extends BaseAnticipationAnalysis {

        /**
         * The anticipation type
         */
        public type: AnticipationType = AnticipationType.PAYLINE;

        /**
         * Perform the payline analysis
         * @param analysisResults the results object to process the check
         */
        public analyzeAnticipation( analysisResults: AnticipationAnalysisForContext ): void {
            if ( !this.shouldPerformAnalysis( analysisResults.anticipationContext ) ) {
                // Conditions in the Anticipation Definition have not been met.
                return;
            }
            const symbolGroups: SymbolGroup[] = analysisResults.getSymbolGroups( this._anticipationDefinition.symbolGroups );
            const paylines: number[][] = this.getPaylineSubsections( analysisResults.getPaylinesFromEvalConfig(), symbolGroups );
            const groupNames: string[] = analysisResults.getGroupNamesFromAnticipationStates();
            let anticipationId: string = this._anticipationDefinition.id;
            let conditionsPassed: boolean = false;

            // Check through all paylines
            for ( let paylineIndex = 0; paylineIndex < paylines.length; paylineIndex++ ) {
                const payline = paylines[paylineIndex];

                // Append the payline index if configured to do so.
                if ( this._anticipationDefinition.appendLineIndex ) {
                    anticipationId = this._anticipationDefinition.id + "_" + paylineIndex;
                }

                let anticipationActive: boolean = false;
                let symbolAnticipationAdded: boolean = false;
                let symbolCount: number = 0;
                let requiredSymbols: string[] = ( this._anticipationDefinition.requiredLineSymbols?.slice() ?? [] );

                // Get the symbols along the payline
                let symbols = analysisResults.getSymbolSubset( analysisResults.getSymbolListFromContext(), payline );

                // Analyze the symbols
                for ( let i = 0; i < symbols.length; i++ ) {
                    let sym = symbols[i];
                    let groupName: string = symbolGroups[i].name;

                    // Remove this symbol from the list of remaining required symbols if applicable.
                    if ( requiredSymbols.length > 0 ) {
                        Zen.ArrayUtilities.remove( requiredSymbols, sym );
                    }

                    // If the line should anticipate thus far
                    if ( anticipationActive ) {

                        // If we're past the max symbols, break out
                        if ( ( this._anticipationDefinition.maxSymbols !== undefined ) && ( symbolCount >= this._anticipationDefinition.maxSymbols ) ) {
                            break;
                        }
                    } else {

                        // If we've reached the min symbols and there are no required symbols left, start anticipation
                        if ( symbolCount + 1 >= this._anticipationDefinition.minSymbols && requiredSymbols.length === 0 ) {
                            anticipationActive = true;
                        }
                    }

                    if ( anticipationActive ) {
                        analysisResults.addAnticipationIdToStates( groupName, anticipationId );
                        conditionsPassed = true;
                    }

                    // If this is the first group on this line to anticipate, add the anticipation to the preceding symbols.
                    if ( anticipationActive && !symbolAnticipationAdded ) {

                        // Loop through the symbols prior to this one and add this anticipation to them.
                        for ( let index = i - 1; index >= 0; index-- ) {
                            let symbolIndex = payline[index];
                            let height = symbolGroups[index].symbolIndices.indexOf( symbolIndex );
                            let previousGroupName = groupNames[index];
                            analysisResults.addAnticipationIdToSymbolStatesIfNotExisis( previousGroupName, height, anticipationId );
                        }

                        symbolAnticipationAdded = true;
                    }

                    // If this is a symbol we care about, increment the count
                    if ( this._anticipationDefinition.symbols.indexOf( sym ) >= 0 ) {
                        symbolCount++;

                        // Add up the total matching symbol count
                        analysisResults.addSymbolCountToTotalMatchingCount( anticipationId, groupName, symbolCount );

                        // If we're anticipating, add the anticipation state to this symbol.
                        if ( anticipationActive ) {
                            // Get the vertical position of this symbol in this symbol group.
                            let symbolIndex: number = payline[i];
                            let height: number = symbolGroups[i].symbolIndices.indexOf( symbolIndex );

                            // Add the anticipation state.
                            analysisResults.addAnticipationIdToSymbolStatesIfNotExisis( groupName, height, anticipationId );
                        }
                    } else if ( this._anticipationDefinition.isLeftToRight ) { // Otherwise, if we need left to right connection, anticipation stops here
                        break;
                    }
                }
            }

            // If this didn't meet the criteria, then trash the counts
            if ( !conditionsPassed ) {
                analysisResults.removeIdFromMatchingCounts( this._anticipationDefinition.id );
            }

            this.performReelAlignmentCheck( analysisResults );
        }

        /**
         * Gets the subsections of the given paylines that run through the given symbol groups
         * @param paylines 
         * @param symbolGroups 
         */
        private getPaylineSubsections( paylines: number[][], symbolGroups: SymbolGroup[] ): number[][] {
            // First get the combined array of all symbols within the symbol groups to be used
            let combinedSymbolGroup: number[] = [];
            for ( const group of symbolGroups ) {
                combinedSymbolGroup.push( ...group.symbolIndices );
            }

            // Then trim each payline only to the symbol indices we care about, creating a subsection of the full line
            let trimmedLines: number[][] = [];
            for ( const payline of paylines ) {
                trimmedLines.push( ArrayUtilities.intersection( payline, combinedSymbolGroup, true ) );
            }

            return trimmedLines;
        }

    }

    Zen.Factory.register( PayLineAnticipationAnalysis, AnticipationType.PAYLINE, BaseAnticipationAnalysis.FACTORY_CATEGORY );
}