/// <reference path="ASFBaseWinSequenceCollection.ts" />
/// <reference path="ASFStandardWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of condensed win results
     */
    export class ASFCondensedWinSequenceCollection extends ASFBaseWinSequenceCollection {

        /**
         * Parse the win results from the packet data
         * @param config The ASF configuration
         * @param visArea The current vis area
         * @param bet The current bet
         * @param inFreeSpins whether currently in free spins or not
         * @param packetData The packet data
         */
        public parse( config: ASFConfiguration, visArea: ASFVisibleArea, bet: ASFBet, inFreeSpins: boolean, packetData: any ): void {
            this.winAmount = 0;

            if ( packetData ) {
                if ( packetData.Win.length === undefined ) {
                    packetData.Win = [packetData.Win];
                }

                this.sequences = undefined;

                for ( let winData of packetData.Win ) {
                    let win = new ASFWinSequence();

                    win.id = String( winData.attributes.id );
                    if ( config && config.winSequences ) {
                        let winConfig = config.winSequences[win.id];
                        if ( !winConfig ) {
                            zenDiagnostics.warn( "ASFCondensedWinSequenceCollection: Win sequence not defined: id = " + win.id );
                            win.sequenceType = ASFWinSequenceType.STANDARD;
                        } else {
                            if ( winConfig.sequenceType === ASFWinSequenceType.IGNORE ) {
                                continue;
                            }

                            win.sequenceType = winConfig.sequenceType;
                            win.gameStates = winConfig.gameStates;
                            win.metaData = winConfig.metaData;
                        }
                    } else {
                        win.sequenceType = ASFWinSequenceType.STANDARD;
                    }

                    win.positions = [];
                    win.symbols = [];

                    win.numberOfWins = parseInt( winData.attributes.numWins, 10 );
                    win.payline = parseInt( winData.attributes.paylines, 10 );

                    win.winAmount = parseInt( winData.attributes.totalNumCoinsWon, 10 ) * bet.coinSize;

                    let matches = StringUtilities.numberArray( winData.attributes.allMatchingPositions, false );
                    for ( let match of matches ) {
                        let mappedPosition = config.mapVisiblePosition( match );
                        win.positions.push( mappedPosition );
                        win.symbols.push( visArea.symbols[mappedPosition] );
                    }

                    /*
                    // Multipliers aren't supported in condensed wins; have to pull them from the standard wins
                    if ( Utilities.exists( winData.attributes.multipliers ) ) {
                        win.multipliers = StringUtilities.numberArray( String( winData.attributes.multipliers ) );
                    } else if ( Utilities.exists( winData.attributes.multiplier ) ) {
                        // Handle singular multiplier attribute (convert to array)
                        const multiplierValue = parseInt( String( winData.attributes.multiplier ), 10 );
                        if ( !isNaN( multiplierValue ) && multiplierValue > 0 ) {
                            win.multipliers = [multiplierValue];
                        }
                    }
                    */

                    if ( win.freeSpinsAwarded !== undefined ) {
                        win.freeSpinsAwarded *= win.numberOfWins;
                    }

                    this.addSequence( win );
                }
            }
        }

        /**
         * Fill in any missing fields, such as the multipliers, from the standard wins
         * @param standardWins The standard wins
         */
        public fillFromStandardWins( standardWins: ASFStandardWinSequenceCollection ): void {
            // The uncompressed win sequences generally hold more data, so use those in cases where there's only
            // a single win
            if (
                this.sequences &&
                ( this.sequences.length > 0 ) &&
                standardWins &&
                standardWins.sequences &&
                ( standardWins.sequences.length > 0 )
            ) {
                for ( let i = 0; i < this.sequences.length; i++ ) {
                    if ( this.sequences[i].numberOfWins !== 1 ) {
                        continue;
                    }

                    let foundSequence = standardWins.getSequenceById( this.sequences[i].id );
                    if ( foundSequence !== undefined ) {
                        this.sequences[i] = foundSequence;
                    }
                }
                this.sortSequences();
            }
        }
    }
}