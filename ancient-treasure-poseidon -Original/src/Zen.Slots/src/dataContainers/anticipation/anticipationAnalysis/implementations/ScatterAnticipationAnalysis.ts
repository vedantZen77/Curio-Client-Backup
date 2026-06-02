/// <reference path="../BaseAnticipationAnalysis.ts"/>
/// <reference path="../../../../enums/anticipation/anticipationType.ts"/>

module Zen.Slots {
    /**
     * Class for scatter anticipation analysis
     */
    export class ScatterAnticipationAnalysis extends BaseAnticipationAnalysis {
        /**
         * The anticipation type
         */
        public type: AnticipationType = AnticipationType.SCATTER;

        /**
         * Perform the scatter analysis
         * @param analysisResults the results object to process the check
         */
        public analyzeAnticipation( analysisResults: AnticipationAnalysisForContext ): void {

            if ( !this.shouldPerformAnalysis( analysisResults.anticipationContext ) ) {
                // Conditions in the Anticipation Definition have not been met.
                return;
            }

            // The config is a bit inconsistent with terminology.  The "minReels" (which should be groups) refers to how many
            // reels/groups have been found that contain the symbol.  The "minSymbols" and "maxSymbols" however refer to the quantity
            // of symbols that should be anticipated because 1 fewer than that have already been found.
            // So, the "matching" variables are used below to make the logic more consistent.
            // The "isLeftToRight" name also assumes the groups represent columns from left to right, which isn't necessarily the case.
            // TODO: Rename all of these fields in the config to the variables below so they are consistent and general enough to be
            // correct for both spinning and cascading games.

            // The number of matching groups required (not counting the one we are considering anticipation for) in order to activate
            // anticipation for this group
            let minMatchingGroupsRequired = this._anticipationDefinition.minReels;

            // The minimum number of matching symbols required (not counting the ones in the group we are considering anticipation for)
            // in order to activate anticipation for this group
            let minMatchingSymbolsRequired = ( this._anticipationDefinition.minSymbols !== undefined ) ?
                ( this._anticipationDefinition.minSymbols - 1 ) : undefined;

            // The maximum number of matching symbols allowed (not counting the ones in the group we are considering anticipation for)
            // in order to activate anticipation for this group
            let maxMatchingSymbolsRequired = ( this._anticipationDefinition.maxSymbols !== undefined ) ?
                ( this._anticipationDefinition.maxSymbols - 1 ) : undefined;

            // If true, then a group that contains no matching symbols nullifies any symbols found in groups after that group
            let noEmptyGroupsAllowed = this._anticipationDefinition.isLeftToRight;

            let symbolGroups: SymbolGroup[] = analysisResults.getSymbolGroups( this._anticipationDefinition.symbolGroups );

            let scatterCounts = analysisResults.getScatterCounts( this._anticipationDefinition.symbols, this._anticipationDefinition.id, symbolGroups );
            let conditionsPassed: boolean = false;

            // For each group...
            for ( let groupIndex = 0; groupIndex < symbolGroups.length; ++groupIndex ) {

                // These will hold the number of "relevant" symbols/groups.  When noEmptyGroupsAllowed is true, only the symbols in
                // consecutively non-empty groups are considered.  When false, all cumulative symbols are considered.
                let relevantSymbolCountPostInsert = 0;
                let relevantGroupCountPostInsert = 0;

                if ( noEmptyGroupsAllowed ) {
                    let consecutiveSymbolCountPostInsert = 0;
                    let consecutiveGroupCountPostInsert = 0;

                    let emptyGroupBeforeThisGroup = false;

                    // For each group, scan through and see how many symbols are consecutive (the group in question can be considered to have
                    // a symbol for the purposes of extending the streak, because we are trying to determine if the current group should be
                    // anticipated).
                    for ( let groupIndexCheck = 0; groupIndexCheck < scatterCounts.symbolCountsPerGroupPreInsert.length; ++groupIndexCheck ) {
                        let symbolCountPostInsert: number;
                        if ( groupIndexCheck < groupIndex ) {

                            // For groups before the group being considered for anticipation, count up all the symbols (since the newly inserted
                            // symbols will have already come in)
                            symbolCountPostInsert = scatterCounts.symbolCountsPerGroupPreInsert[groupIndexCheck] +
                                scatterCounts.symbolCountsPerGroupJustInsert[groupIndexCheck];
                        } else {

                            // For groups at or after the group being considered for anticipation, only count the symbols that were there before
                            // the insert, since the user has not seen them yet
                            symbolCountPostInsert = scatterCounts.symbolCountsPerGroupPreInsert[groupIndexCheck];
                        }

                        if ( symbolCountPostInsert > 0 ) {

                            // If at least one symbol in this group, increment the counts for consecutive symbols and groups
                            consecutiveSymbolCountPostInsert += symbolCountPostInsert;
                            ++consecutiveGroupCountPostInsert;
                        } else {

                            // If no symbols in this group...

                            // If this group is before the group being considered for anticipation, set the flag so that anticipation is disabled,
                            // since the consecutive streak is broken
                            if ( groupIndexCheck < groupIndex ) {
                                emptyGroupBeforeThisGroup = true;
                            }

                            // If this is the group being considered for anticipation, continue on because anticipation could still be valid if a hypothetical
                            // special symbol in this group were to extend the streak
                            if ( groupIndexCheck !== groupIndex ) {
                                break;
                            }
                        }
                    }

                    // If we encountered an empty group before the group being considered for anticipation, then leave the relevant counts at 0.
                    // Otherwise, set them so they can be checked against the constraints below
                    if ( !emptyGroupBeforeThisGroup ) {
                        relevantSymbolCountPostInsert = consecutiveSymbolCountPostInsert;
                        relevantGroupCountPostInsert = consecutiveGroupCountPostInsert;
                    }
                } else {

                    // All cumulative symbols are considered (they do not need to be consecutive like above)

                    // The symbols seen so far are the cumulative symbols up to this group.  The symbols about to insert into this group should not be
                    // considered though since they haven't been seen yet.
                    relevantSymbolCountPostInsert = scatterCounts.cumulativeSymbolCountsPerGroupPostInsert[groupIndex] -
                        scatterCounts.symbolCountsPerGroupJustInsert[groupIndex];

                    // The groups seen so far are the cumulative groups up to this group.  The symbols about to insert into this group should not be
                    // considered though since they haven't been seen yet, and so this group is subtracted off only if the group has special symbols
                    // about to insert, and didn't have any before the insert.
                    relevantGroupCountPostInsert = scatterCounts.cumulativeGroupCountsPerGroupPostInsert[groupIndex];
                    if ( scatterCounts.symbolCountsPerGroupJustInsert[groupIndex] > 0 ) {
                        if ( scatterCounts.symbolCountsPerGroupPreInsert[groupIndex] === 0 ) {
                            --relevantGroupCountPostInsert;
                        }
                    }
                }

                // Compare the counts against the constraints
                let minSymbolsReached = ( relevantSymbolCountPostInsert >= minMatchingSymbolsRequired );
                let minGroupsReached = ( minMatchingGroupsRequired === undefined ) || ( relevantGroupCountPostInsert >= minMatchingGroupsRequired );
                let maxSymbolsExceeded = ( maxMatchingSymbolsRequired !== undefined ) && ( relevantSymbolCountPostInsert > maxMatchingSymbolsRequired );
                let conditionsMet = minSymbolsReached && minGroupsReached && !maxSymbolsExceeded;

                // If the conditions are met, record the anticipation id for the group
                if ( conditionsMet ) {
                    analysisResults.addAnticipationIdToStates( symbolGroups[groupIndex].name, this._anticipationDefinition.id );
                    conditionsPassed = true;
                }

                // Add up the total matching symbol count
                analysisResults.addSymbolCountToTotalMatchingCount( this._anticipationDefinition.id,
                    symbolGroups[groupIndex].name,
                    scatterCounts.cumulativeSymbolCountsPerGroupPostInsert[groupIndex] );
            }

            // If this didn't meet the criteria, then trash the counts
            if ( !conditionsPassed ) {
                analysisResults.removeIdFromMatchingCounts( this._anticipationDefinition.id );
            }

            this.performReelAlignmentCheck( analysisResults );
        }
    }

    Zen.Factory.register( ScatterAnticipationAnalysis, AnticipationType.SCATTER, BaseAnticipationAnalysis.FACTORY_CATEGORY );
}