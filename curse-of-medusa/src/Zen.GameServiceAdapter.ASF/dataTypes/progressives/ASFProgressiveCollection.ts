/// <reference path="ASFProgressiveJackpot.ts" />
/// <reference path="ASFProgressiveFGWin.ts" />
/// <reference path="ASFProgressiveWin.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a single progressive jackpot information
     */
    export class ASFProgressiveCollection implements IASFDataContainer {

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.PROGRESSIVE_JACKPOT;

        /**
         * The minimum polling time
         */
        public minPoll: number;

        /**
         * The client offset
         */
        public clientOffset: number;

        /**
         * Collection of jackpots
         */
        public jackpots: ASFProgressiveJackpot[];

        /**
         * Total win amount from progressive jackpots
         */
        public winAmount: number;

        /**
         * (Optional) Collection of wins
         */
        public wins?: ASFProgressiveWin[];

        /**
         * (Optional) Collection of wins in free games
         */
        public freeGameWins?: ASFProgressiveFGWin[];

        /**
         * Parses the packet data
         * @param config the ASF configuration
         * @param copyWins TRUE when any wins from the previousData should be copied into this new instance.
         * @param packetData The packet data.
         * @param previousData The previous packet's information. Used to determine if wins took place.
         */
        public parse( config: ASFConfiguration, copyWins: boolean, packetData: any, previousData?: ASFProgressiveCollection ): void {

            if ( Utilities.exists( packetData.attributes ) ) {
                if ( Utilities.exists( packetData.attributes.minPoll ) ) {
                    this.minPoll = Number( packetData.attributes.minPoll );
                }
                if ( Utilities.exists( packetData.attributes.clientOffset ) ) {
                    this.clientOffset = Number( packetData.attributes.clientOffset );
                }
            }

            if ( ( this.minPoll === undefined ) && ( previousData !== undefined ) ) {
                this.minPoll = previousData.minPoll;
            }
            if ( ( this.clientOffset === undefined ) && ( previousData !== undefined ) ) {
                this.clientOffset = previousData.clientOffset;
            }

            if ( packetData.Wins && packetData.Wins.Win ) {
                this.wins = [];

                if ( packetData.Wins.Win.length === undefined ) {
                    packetData.Wins.Win = [packetData.Wins.Win];
                }

                for ( let winData of packetData.Wins.Win ) {
                    let win = new ASFProgressiveWin();
                    win.parse( config, winData );
                    this.wins.push( win );

                    if ( this.winAmount === undefined ) {
                        this.winAmount = 0;
                    }
                    this.winAmount += win.winAmount;
                }
            }

            if ( packetData.FGWinHistory && packetData.FGWinHistory.FGWin ) {
                this.freeGameWins = [];

                if ( packetData.FGWinHistory.FGWin.length === undefined ) {
                    packetData.FGWinHistory.FGWin = [packetData.FGWinHistory.FGWin];
                }

                for ( let winData of packetData.FGWinHistory.FGWin ) {
                    let win = new ASFProgressiveFGWin();
                    win.parse( config, winData );
                    this.freeGameWins.push( win );
                }
            }

            if ( previousData !== undefined && copyWins ) {

                if ( previousData.wins !== undefined ) {
                    this.wins = [];

                    for ( let previousWin of previousData.wins ) {
                        this.wins.push( previousWin );

                        if ( this.winAmount === undefined ) {
                            this.winAmount = 0;
                        }
                        this.winAmount += previousWin.winAmount;
                    }
                }

                if ( previousData.freeGameWins !== undefined ) {
                    this.freeGameWins = [];

                    for ( let previousWin of previousData.freeGameWins ) {
                        this.freeGameWins.push( previousWin );
                    }
                }
            }

            if ( packetData.Jackpots && packetData.Jackpots.Jackpot ) {
                this.jackpots = [];

                if ( packetData.Jackpots.Jackpot.length === undefined ) {
                    packetData.Jackpots.Jackpot = [packetData.Jackpots.Jackpot];
                }

                for ( let jackpotData of packetData.Jackpots.Jackpot ) {
                    let jackpot = new ASFProgressiveJackpot();
                    jackpot.parse( config, jackpotData );

                    if ( previousData !== undefined ) {
                        this.determineIfAwarded( jackpot, previousData );
                    }

                    this.jackpots.push( jackpot );
                }
            }
        }

        /**
         * Gets a progressive jackpot by ID
         * @param id The jackpot ID
         */
        public getProgressive( id: string ): ASFProgressiveJackpot {
            if ( this.jackpots !== undefined ) {
                for ( let jackpot of this.jackpots ) {
                    if ( jackpot.uniqueId === id ) {
                        return jackpot;
                    }
                }
            }
            return undefined;
        }

        /**
         * Gets a progressive win by ID
         * @param id The jackpot ID
         */
        public getWin( id: string ): ASFProgressiveWin {
            if ( this.wins !== undefined ) {
                for ( let win of this.wins ) {
                    if ( win.uniqueId === id ) {
                        return win;
                    }
                }
            }
            if ( this.freeGameWins !== undefined ) {
                for ( let win of this.freeGameWins ) {
                    if ( win.uniqueId === id ) {
                        return win;
                    }
                }
            }
            return undefined;
        }

        private determineIfAwarded( jackpot: ASFProgressiveJackpot, previousData: ASFProgressiveCollection ): void {
            const previousJackpot = previousData.getProgressive( jackpot.uniqueId );

            if ( previousJackpot ) {
                const jackpotWin = this.getWin( jackpot.uniqueId );
                const previousWin = previousData.getWin( jackpot.uniqueId );

                // If the jackpot "instance" has changed then somebody has won it (either current user or external user)
                if ( jackpot.jackpotNumber !== previousJackpot.jackpotNumber ) {
                    const currentJackpotNumber = parseInt( jackpot.jackpotNumber, 10 );
                    const previousJackpotNumber = parseInt( previousJackpot.jackpotNumber, 10 );
                    let delta = currentJackpotNumber - previousJackpotNumber;

                    // Account for potential wrapping of the jackpotNumber
                    if ( delta < 0 ) {
                        delta = currentJackpotNumber;
                    }

                    if ( jackpotWin === undefined || jackpotWin.jackpotNumber !== previousJackpot.jackpotNumber || delta > 1 ) {

                        // If there is no win then the change must be due to an external win; or
                        // If there is a win but its jackpot "instance" is different than the previous jackpot's then it
                        // must be an old win (repeated forward through the round), or the jackpot has advanced instances
                        // more than once, both of which mean there was an external win as well as a current user win
                        jackpot.wasAwardedExternally = true;
                    }
                }

                if ( previousWin === undefined && jackpotWin !== undefined ) {

                    // If this is the first appearance of a win (not forwarded through the round) then queue the reset for the
                    // next progressive update to avoid showing meter drops before the player has been presented with their win
                    jackpot.pendingAward = true;
                }

                jackpot.hasBeenAwarded = ( jackpot.wasAwardedExternally || previousJackpot.pendingAward );
            }
        }
    }
}