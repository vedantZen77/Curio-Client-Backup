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
        protected getSpinResult( state: string ): Zen.Slots.ISpinResult {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );

            const resultSourceFeature = ( this._config.reelResultOverrides.getValue( slotData.currentStage ) ?? slotData.currentStage );
            let stage: AnvilSlotStage = slotData.stages[resultSourceFeature];
            if ( !stage || !stage.visArea ) {
                stage = slotData.stages[slotData.nextStage];
            }

            let reelResults: AnvilVisibleArea = stage.visArea;

            let result = new ASFSpinResult();
            result.reelState = new ASFReelState( this._config, reelResults.reelVisResults[reelResults.reelVisResults.length - 1], slotData );
            result.cascades = this.generateReelCascades( state, slotData, result, reelResults );
            result.winAmount = slotData.winAmount;
            result.totalWinAmount = slotData.totalWinAmount;
            result.activeMultiplier = stage.activeMultiplier;
            result.nextMultiplier = slotData.stages[slotData.nextStage].activeMultiplier;

            this.validateReelState( result.reelState );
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
            if ( !reelResults ) {
                return undefined;
            }

            const cascadeList = this.generateMainViewCascades( gameState, slotData, result, reelResults, slotData.rowCount, slotData.columnCount );
            if ( cascadeList && cascadeList.length > 0 ) {
                ( result.reelState as ASFReelState ).symbolList = cascadeList[cascadeList.length - 1].endState;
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
            if ( reelResults.reelVisResults.length === 1 ) {

                const slide = reelResults.reelVisResults[0];
                let winSequences: AnvilWinSequence[] = [];
                if ( slide.wins?.sequences !== undefined ) {
                    winSequences = this.processWinSequences( slide.wins.sequences, gameState ) as AnvilWinSequence[];
                }

                // If there ARE win sequences despite there being only one result, the wins must  be ones which don't result in cascades.
                // Sometimes certain win sequences (such as feature triggers) don't explode & cascade, essentially acting as blockers.
                // In those cases, store the wins right on the spin result instead.
                for ( const sequence of winSequences ) {
                    result.addSequence( sequence );
                }

                return undefined;
            }

            let cascadeList: ASFCascadeResult[] = [];
            for ( let slideIndex = 0; slideIndex < reelResults.reelVisResults.length; slideIndex++ ) {
                const isLastSlide = ( slideIndex === reelResults.reelVisResults.length - 1 );
                const slide = reelResults.reelVisResults[slideIndex];

                let winSequences: AnvilWinSequence[] = [];
                if ( slide.wins?.sequences !== undefined ) {
                    winSequences = this.processWinSequences( slide.wins.sequences, gameState ) as AnvilWinSequence[];
                }

                const cascade = new ASFCascadeResult();
                cascade.id = slide.id;
                cascade.explodePositions = undefined;
                cascade.cascadePositions = undefined;
                cascade.addedSymbols = undefined;
                cascade.isFeatureTrigger = false;
                // cascade.activeMultiplier = slide.multiplier;

                cascade.startState = slide.symbols;
                if ( !isLastSlide ) {
                    cascade.endState = reelResults.reelVisResults[slideIndex + 1].symbols;
                }

                // If there were any win sequences, find those associated with this reel slide.
                if ( winSequences.length > 0 ) {
                    const slideWinSequences: ASFWinSequence[] = winSequences.filter( ( s ) => s.cascadeRound === slideIndex );

                    for ( let i = slideWinSequences.length - 1; i >= 0; --i ) {
                        const sequence = slideWinSequences[i];
                        let targetCascade = cascade;

                        // If this is the last reel result, there won't be a cascade generated based on it.
                        // However the service may have returned win sequences as being attached to this slide.
                        // In that case specifically, attach them to the previous cascade so the client may present them.
                        if ( isLastSlide && cascadeList.length > 0 ) {
                            targetCascade = cascadeList[cascadeList.length - 1];
                            slideWinSequences.splice( i, 1 );
                        }

                        targetCascade.addSequence( sequence );

                        // Mark the target cascade as a feature trigger if any sequences were triggers.
                        if ( sequence.isFeatureTrigger ) {
                            targetCascade.isFeatureTrigger = true;
                        }
                    }

                    // If there were any wins on this sequence, then it should have exploded symbols.
                    if ( slideWinSequences.length > 0 ) {
                        cascade.explodePositions = [];
                        for ( let sequence of slideWinSequences ) {
                            for ( let position of sequence.positions ) {
                                if ( cascade.explodePositions.indexOf( position ) < 0 ) {
                                    cascade.explodePositions.push( position );
                                }
                            }
                        }
                    }
                }

                let columnData: number[][] = [];
                for ( let i = 0; i < columnCount; i++ ) {
                    columnData[i] = [];
                }
                if ( cascade.explodePositions ) {
                    cascade.cascadePositions = {};

                    for ( let column = 0; column < columnCount; column++ ) {
                        for ( let row = 0; row < rowCount; row++ ) {
                            const position = this._config.mapTopLeftPosition( ( row * columnCount ) + column );
                            if ( cascade.explodePositions.indexOf( position ) >= 0 ) {
                                columnData[column].push( row );
                            }
                        }
                    }
                }

                // Determine what symbols were added and which ones cascaded to which location.
                for ( let i = 0; i < columnCount; i++ ) {
                    let rowsWithExplodedSymbols = columnData[i];
                    rowsWithExplodedSymbols.sort( ( a, b ) => a - b );

                    // Determine the added symbols based on which rows had a symbol removed in this column.
                    if ( cascade.endState !== undefined ) {
                        if ( cascade.addedSymbols === undefined ) {
                            cascade.addedSymbols = {};
                        }

                        for ( let j = 0; j < rowsWithExplodedSymbols.length; j++ ) {
                            let position = this._config.mapTopLeftPosition( ( j * columnCount ) + i );
                            cascade.addedSymbols[position] = cascade.endState[position];
                        }
                    }

                    // If there is any data and it wasn't the size of the entire column, some symbols may cascade.
                    if ( ( rowsWithExplodedSymbols.length > 0 ) && ( rowsWithExplodedSymbols.length < rowCount ) ) {

                        // Create a bottom-to-top list of the rows whose symbols weren't removed.
                        let bottomUpRowsWithoutExplodedSymbols: number[] = [];
                        for ( let j = rowCount - 1; j >= 0; j-- ) {
                            if ( rowsWithExplodedSymbols.indexOf( j ) < 0 ) {
                                bottomUpRowsWithoutExplodedSymbols.push( j );
                            }
                        }

                        // Scan upwards from the bottom of the column.
                        let toPosition: number = rowCount - 1;

                        while ( bottomUpRowsWithoutExplodedSymbols.length > 0 ) {
                            let fromPosition = bottomUpRowsWithoutExplodedSymbols.shift();

                            // If the position of the next surviving symbol doesn't match the next lowest position in the column, then there
                            // must be positions below it which exploded. Map that it should travel down to this position.
                            if ( fromPosition !== toPosition ) {
                                cascade.cascadePositions[this._config.mapTopLeftPosition( ( fromPosition * columnCount ) + i )] =
                                    this._config.mapTopLeftPosition( ( toPosition * columnCount ) + i );
                            }
                            toPosition--;
                        }
                    }
                }

                cascadeList.push( cascade );
            }

            if ( cascadeList.length > 0 ) {
                let lastCascade = cascadeList[cascadeList.length - 1];
                if (
                    ( lastCascade.id !== "Initial" ) &&
                    ( lastCascade.explodePositions === undefined ) &&
                    ( lastCascade.winSequences === undefined ) &&
                    ( lastCascade.triggerSequences === undefined )
                ) {
                    cascadeList.pop();
                } else if ( ( cascadeList.length === 1 ) && !cascadeList[0].isFeatureTrigger ) {
                    cascadeList = undefined;
                }
            }

            if ( ( cascadeList !== undefined ) && ( cascadeList.length === 0 ) ) {
                cascadeList = undefined;
            }

            return cascadeList;
        }

        /**
         * Processes the given win sequences in-place, assigning their appropriate metadata and sequence types.
         * @param sequences The sequences to process.
         * @param gameState The active game state for the given cascades.
         */
        private processWinSequences( sequences: ASFWinSequence[], gameState: string ): ASFWinSequence[] {

            for ( const sequence of sequences ) {

                // Pull feature-specific meta data.
                if ( Utilities.exists( sequence.metaData ) ) {
                    if ( sequence.metaData[gameState] !== undefined ) {
                        sequence.metaData = sequence.metaData[gameState];
                    } else {
                        sequence.metaData = sequence.metaData.ALL;
                    }
                    if ( Utilities.exists( sequence.metaData.freeSpinsAwarded ) ) {
                        sequence.freeSpinsAwarded = Number( sequence.metaData.freeSpinsAwarded );
                    }
                    if ( Utilities.exists( sequence.metaData.sequenceType ) ) {
                        sequence.sequenceType = sequence.metaData.sequenceType;
                    }
                }

                // If it's meant to be ignored, stop here.
                if ( sequence.sequenceType === ASFWinSequenceType.IGNORE ) {
                    continue;
                }

                // If no sequenceType is determined by its metadata config, figure it out.
                if ( ( sequence.sequenceType === undefined ) || ( sequence.sequenceType === ASFWinSequenceType.UNKNOWN ) ) {
                    if ( sequence.isFeatureTrigger ) {
                        if ( this._config.gameType === ASFGameType.LINES ) {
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