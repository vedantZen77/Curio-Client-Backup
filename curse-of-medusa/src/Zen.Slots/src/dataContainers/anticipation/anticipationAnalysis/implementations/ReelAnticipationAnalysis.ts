/// <reference path="../BaseAnticipationAnalysis.ts"/>
/// <reference path="../../../../enums/anticipation/anticipationType.ts"/>

module Zen.Slots {
    /**
     * Class for reel anticipation analysis
     */
    export class ReelAnticipationAnalysis extends BaseAnticipationAnalysis {
        /**
         * The anticipation type
         */
        public type: AnticipationType = AnticipationType.REEL;

        /**
         * Perform the payline analysis
         * @param analysisResults the results object to process the check
         */
        public analyzeAnticipation( analysisResults: AnticipationAnalysisForContext ): void {
            if ( !this.shouldPerformAnalysis( analysisResults.anticipationContext ) ) {
                // Conditions in the Anticipation Definition have not been met.
                return;
            }
            // go through each symbol within a symbol group.
            // If the count of symbols is between min/max then continue to the next group
            // Continue searching the symbol groups until mismatch, maxReelsToSearch is hit, or all symbol groups are searched
            let symbolGroups: SymbolGroup[] = analysisResults.getSymbolGroups( this._anticipationDefinition.symbolGroups );
            let currentGroupCount: number;
            const maxSymbols: number = this._anticipationDefinition.maxSymbols ?? Number.MAX_VALUE;
            const maxSymbolGroupsToSearch: number = this._anticipationDefinition.maxSymbolGroupsToSearch ?? Number.MAX_VALUE;

            let startIndex: number;
            let iterator: number;

            // set correct conditions for searching based on isLeftToRight param
            if ( this._anticipationDefinition.isLeftToRight ) {
                startIndex = 0;
                iterator = 1;
            } else {
                startIndex = symbolGroups.length - 1;
                iterator = -1;
            }

            const matchingSymbolGroups: SymbolGroup[] = [];
            const nonMatchingSymbolGroups: SymbolGroup[] = [];
            let maxSearchCount: number = Math.min( symbolGroups.length - 1, maxSymbolGroupsToSearch );
            let matchingCounts: number = 0;

            // search through all groups until an exit condition is hit, or all groups are searched
            for ( let groupIndex = startIndex;
                ( matchingSymbolGroups.length + nonMatchingSymbolGroups.length ) <= maxSearchCount;
                groupIndex += iterator ) {

                const symbolGroup = symbolGroups[groupIndex];
                currentGroupCount = 0;

                let relativeSymbolIndex: number = 0;
                for ( let symbolIndex of symbolGroup.symbolIndices ) {
                    // NOTE: Could consider using getSymbolLists for cascades...
                    // but I believe this should only be using final results, so it is likely doing extra work if calling that.
                    const symName = analysisResults.getSpinResultSymbolForIndexFromContext( symbolIndex );
                    if ( this._anticipationDefinition.symbols.indexOf( symName ) >= 0 ) {
                        currentGroupCount++;
                        analysisResults.addAnticipationIdToSymbolStates( symbolGroup.name, relativeSymbolIndex, this._anticipationDefinition.id );
                    }
                    relativeSymbolIndex++;
                }

                if ( currentGroupCount >= this._anticipationDefinition.minSymbols && currentGroupCount <= maxSymbols ) {
                    // This reel matches symbol requirements. At the very least continue analyzing groups.
                    // If this does match the other requirement(s) (minReels) than add to the results.
                    matchingSymbolGroups.push( symbolGroup );
                    matchingCounts += currentGroupCount;
                } else {
                    nonMatchingSymbolGroups.push( symbolGroup );
                    if ( currentGroupCount > 0 ) {
                        analysisResults.clearSymbolAnticipationForGroups( [symbolGroup], this._anticipationDefinition.id );
                    }
                    // TODO: Consider adding on the counts on missed groups too. For now just carry the number from the matching groups
                }

                // Add the current count to the symbol count.
                analysisResults.addSymbolCountToTotalMatchingCount( this._anticipationDefinition.id, symbolGroup.name, matchingCounts );

                // If the group is landed already, count the symbols in previous match counts also
                if ( analysisResults.hasGroupLanded( symbolGroup.groupIndex ) ) {
                    const allCurrentCounts = analysisResults.getMatchingCountsForAnticipation( this._anticipationDefinition.id ) as Dictionary<number>;
                    for ( const symbolGroupName in allCurrentCounts ) {
                        // only re-add if this isn't the current group
                        if ( symbolGroupName !== symbolGroup.name ) {
                            allCurrentCounts[symbolGroupName] += currentGroupCount;
                        }
                    }
                }
            }

            // if the definition lists requiredSymbolGroupMatches, make sure those groups are landed.
            if ( Zen.Utilities.exists( this._anticipationDefinition.requiredSymbolGroupMatches ) ) {
                for ( const groupName of this._anticipationDefinition.requiredSymbolGroupMatches ) {
                    let foundRequiredSymbolGroup: boolean = false;
                    for ( const group of matchingSymbolGroups ) {
                        if ( group.name === groupName ) {
                            foundRequiredSymbolGroup = true;
                            break;
                        }
                    }

                    if ( !foundRequiredSymbolGroup ) {
                        // missing group, delete any counts and symbol anticipations then return
                        analysisResults.removeIdFromMatchingCounts( this._anticipationDefinition.id );
                        analysisResults.clearSymbolAnticipationForGroups( symbolGroups, this._anticipationDefinition.id );
                        return;
                    }
                }
            }

            // Now that the initial analysis is done, look at the matching results.
            // Determine what, if any, symbol groups still meet the definition
            // Filter out what groups should be anticipated. Loop through all groups again.
            let currentLoopCount: number = 0;

            // How many additional consecutive symbol groups are needed to allow anticipation on a group. 
            // Make sure to pre-account the target group even if it was a non matching group, subtract it out as a "match" since it has potential to land still.
            const additionalConsecutiveGroupsNeeded: number = this._anticipationDefinition.minReels - 1;
            let didAnticipateGroup: boolean = false;
            for ( let groupIndex = startIndex;
                currentLoopCount <= maxSearchCount;
                groupIndex += iterator ) {
                const symbolGroup = symbolGroups[groupIndex];
                currentLoopCount++;

                // If the group is in requiredSymbolGroupMatches, don't anticipate it, but continue.
                if ( this._anticipationDefinition.requiredSymbolGroupMatches &&
                    this._anticipationDefinition.requiredSymbolGroupMatches.indexOf( symbolGroup.name ) >= 0 ) {
                    continue;
                }

                // If the symbol group is part of context.alreadyLandedSymbolGroupIndices, don't anticipate it, but continue.
                if ( analysisResults.hasGroupLanded( symbolGroup.groupIndex ) ) {
                    continue;
                }

                // ensure there is the min possible consecutive group count. Only want matches that can result in larger wins
                if ( !this.meetsSequentialPreLandedGroupCount( matchingSymbolGroups, additionalConsecutiveGroupsNeeded,
                    symbolGroup, analysisResults.getLandedSymbolGroupIndices() ) ) {
                    continue;
                }

                // From here anticipate the next symbol group. If it was also in the non-matching groups
                // then continue, otherwise, break
                analysisResults.setStateForGroup( symbolGroup.name, this._anticipationDefinition.id );
                didAnticipateGroup = true;
                const matchingMissedGroups = nonMatchingSymbolGroups.filter( ( group ) => {
                    return group.groupIndex === symbolGroup.groupIndex;
                } );

                if ( matchingMissedGroups.length !== 0 ) {
                    break;
                }
            }

            // If for some reason no anticipation was actually shown, destroy the counts and symbol anticipation info
            if ( !didAnticipateGroup ) {
                analysisResults.removeIdFromMatchingCounts( this._anticipationDefinition.id );
                analysisResults.clearSymbolAnticipationForGroups( symbolGroups, this._anticipationDefinition.id );
            }

            this.performReelAlignmentCheck( analysisResults );
        }

        // FIXME:  Check to see if update call list.
        private meetsSequentialPreLandedGroupCount( matchingSymbolGroups: SymbolGroup[], targetCount: number,
            targetGroup: SymbolGroup, landedGroupIndices: number[] ): boolean {
            // start by searching previous groups for a match. If there is any gap in the matching groups, then break out
            let currentCount: number = 0;
            let sequentialMatchGroups: SymbolGroup[];
            for ( let index: number = targetGroup.groupIndex - 1; index >= 0; --index ) {
                sequentialMatchGroups = matchingSymbolGroups.filter( group => {
                    return ( group.groupIndex === index );
                } );
                if ( sequentialMatchGroups.length === 0 ) {
                    break;
                }
                currentCount += sequentialMatchGroups.length;
            }

            // return true if count is satisfied, or continue search if not
            if ( currentCount >= targetCount ) {
                return true;
            }

            // Already landed symbol groups ahead of the target can be counted also
            if ( landedGroupIndices ) {
                sequentialMatchGroups = matchingSymbolGroups.filter( group => {
                    return group.groupIndex > targetGroup.groupIndex && landedGroupIndices.indexOf( group.groupIndex ) >= 0;
                } );
                currentCount += sequentialMatchGroups.length;
            }

            return currentCount >= targetCount;
        }
    }

    Zen.Factory.register( ReelAnticipationAnalysis, AnticipationType.REEL, BaseAnticipationAnalysis.FACTORY_CATEGORY );
}