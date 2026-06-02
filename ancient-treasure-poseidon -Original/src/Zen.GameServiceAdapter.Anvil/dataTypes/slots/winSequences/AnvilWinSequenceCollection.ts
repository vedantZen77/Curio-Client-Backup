module Zen.GameServiceAdapter {

    /**
     * A collection of win results
     */
    export class AnvilWinSequenceCollection extends ASFStandardWinSequenceCollection {

        /**
         * Parse the win results from the packet data
         * @param visArea The current vis area
         * @param bet The current bet
         * @param inFreeSpins NOT USED by Anvil - IGNORE!
         * @param isCondensed TRUE if using condensed wins
         * @param packetData The packet data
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

            if ( packetData ) {
                packetData = ArrayUtilities.wrapAsArray( packetData );

                this.sequences = undefined;

                for ( let winData of packetData ) {
                    let win: AnvilWinSequence = new AnvilWinSequence();

                    if ( winData.attributes.reason !== undefined ) {
                        win.id = String( winData.attributes.reason );
                    } else {
                        win.id = String( winData.attributes.id );
                    }

                    if ( config && config.winSequences ) {
                        let winConfig = config.winSequences[win.id];
                        if ( winConfig && ( winConfig.sequenceType === ASFWinSequenceType.IGNORE ) ) {
                            continue;
                        }

                        if ( winConfig && winConfig.featureType ) {
                            win.sequenceType = ASFWinSequenceType.FEATURE_TRIGGER;
                        }

                        if ( winConfig?.metaData?.freeSpinsAwarded !== undefined ) {
                            if ( winConfig?.metaData?.freeSpinsAwarded[stage] !== undefined ) {
                                win.freeSpinsAwarded = parseInt( winConfig.metaData.freeSpinsAwarded[stage], 10 );
                            } else {
                                win.freeSpinsAwarded = parseInt( winConfig.metaData.freeSpinsAwarded, 10 );
                            }

                            if ( ( win.freeSpinsAwarded === 0 ) || isNaN( win.freeSpinsAwarded ) ) {
                                win.freeSpinsAwarded = undefined;
                            }

                            if ( ( win.sequenceType === ASFWinSequenceType.FEATURE_TRIGGER ) && !win.freeSpinsAwarded ) {
                                win.sequenceType = ASFWinSequenceType.IGNORE;
                            }
                        }
                    }

                    win.positions = [];
                    win.symbols = [];

                    if ( config.gameType === ASFGameType.LINES ) {
                        win.payline = parseInt( winData.attributes.line, 10 );
                    }

                    win.winAmount = parseInt( winData.attributes.amount, 10 );

                    if ( config.isCascadingReels ) {
                        win.cascadeRound = visArea.cascadeIndex;
                        if ( winData.attributes.ways !== undefined ) {
                            win.numberOfWins = parseInt( winData.attributes.ways, 10 );
                        } else {
                            win.numberOfWins = 1;
                        }
                    } else {
                        win.numberOfWins = 1;
                    }

                    // TODO: Must define match positions by paylines
                    let matches = StringUtilities.numberArray( winData.attributes.indexes, false );
                    for ( let match of matches ) {
                        let mappedPosition = config.mapTopLeftPosition( match );
                        win.positions.push( mappedPosition );

                        const symbols = ( ( win.cascadeRound !== undefined ) ?
                            Zen.ArrayUtilities.getClampedElement( parentVisArea.reelVisResults, win.cascadeRound ).symbols :
                            visArea.symbols
                        );
                        win.symbols.push( symbols[mappedPosition] );
                    }

                    if ( win.freeSpinsAwarded !== undefined ) {
                        win.freeSpinsAwarded *= win.numberOfWins;
                    }

                    this.addSequence( win );
                }
            }
        }
    }
}