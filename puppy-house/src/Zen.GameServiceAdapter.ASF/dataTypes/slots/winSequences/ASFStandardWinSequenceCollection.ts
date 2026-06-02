/// <reference path="ASFBaseWinSequenceCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * A collection of standard win results
     */
    export class ASFStandardWinSequenceCollection extends ASFBaseWinSequenceCollection {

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
                    // console.log( "[MULTIPLIER DEBUG] ========== Parsing Win Data ==========" );
                    // console.log( "[MULTIPLIER DEBUG] Raw winData:", winData );
                    // console.log( "[MULTIPLIER DEBUG] winData.attributes:", winData.attributes );
                    // console.log( "[MULTIPLIER DEBUG] Has multiplier attribute:", Utilities.exists( winData.attributes.multiplier ) );
                    // console.log( "[MULTIPLIER DEBUG] Has multipliers attribute:", Utilities.exists( winData.attributes.multipliers ) );
                    if ( winData.attributes.multiplier !== undefined ) {
                        // console.log( "[MULTIPLIER DEBUG] multiplier value:", winData.attributes.multiplier, "Type:", typeof winData.attributes.multiplier );
                    }
                    if ( winData.attributes.multipliers !== undefined ) {
                        // console.log( "[MULTIPLIER DEBUG] multipliers value:", winData.attributes.multipliers, "Type:", typeof winData.attributes.multipliers );
                    }
                    
                    let win = new ASFWinSequence();

                    win.id = String( winData.attributes.id );
                    // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id );
                    if ( config && config.winSequences ) {
                        let winConfig = config.winSequences[win.id];
                        if ( !winConfig ) {
                            zenDiagnostics.warn( "ASFStandardWinSequenceCollection: Win sequence not defined: id = " + win.id );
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

                    win.numberOfWins = 1;
                    win.payline = parseInt( winData.attributes.payline, 10 );

                    win.winAmount = parseInt( winData.attributes.numCoinsWon, 10 ) * bet.coinSize;

                    let matches = StringUtilities.numberArray( winData.attributes.matchPos, false );
                    for ( let match of matches ) {
                        let mappedPosition = config.mapVisiblePosition( match );
                        win.positions.push( mappedPosition );
                        win.symbols.push( visArea.symbols[mappedPosition] );
                    }

                    if ( Utilities.exists( winData.attributes.multipliers ) ) {
                        win.multipliers = StringUtilities.numberArray( String( winData.attributes.multipliers ) );
                        // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id, "- Found multipliers (plural):", win.multipliers );
                    } else if ( Utilities.exists( winData.attributes.multiplier ) ) {
                        // Handle singular multiplier attribute (convert to array)
                        const multiplierValue = parseInt( String( winData.attributes.multiplier ), 10 );
                        // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id, "- Found multiplier (singular):", winData.attributes.multiplier, "Parsed value:", multiplierValue );
                        if ( !isNaN( multiplierValue ) && multiplierValue > 0 ) {
                            win.multipliers = [multiplierValue];
                            // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id, "- Set multipliers array:", win.multipliers );
                        } else {
                            // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id, "- Invalid multiplier value, not setting" );
                        }
                    } else {
                        // console.log( "[MULTIPLIER DEBUG] Win ID:", win.id, "- No multiplier found in attributes. Available attributes:", Object.keys( winData.attributes || {} ) );
                    }

                    this.addSequence( win );
                }
            }
        }
    }
}