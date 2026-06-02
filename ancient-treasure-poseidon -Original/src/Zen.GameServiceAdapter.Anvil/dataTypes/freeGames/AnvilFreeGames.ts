/// <reference path="AnvilFreeGameInfo.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of free games information parsed from an ASF packet
     */
    export class AnvilFreeGames extends ASFFreeGames {

        /**
         * Parse the packet data
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         * @param previousFreeGameData The previous free game data structure
         */
        public parse( config: ASFConfiguration, packetData: any, isRefreshPacket: boolean, previousFreeGameData?: ASFFreeGames ): void {

            /**
             * Pull the "last real wager", which is the last valid bet before free games were initiated
             */
            if ( Utilities.exists( packetData.LastRealWager ) ) {
                let bet = new ASFBet();
                bet.coinSize = parseInt( packetData.LastRealWager.attributes.chipSize, 10 );
                bet.numCoins = parseInt( packetData.LastRealWager.attributes.numChips, 10 );

                if ( Utilities.exists( packetData.LastRealWager.attributes.sideBet ) ) {
                    bet.sideBet = parseInt( packetData.LastRealWager.attributes.sideBet, 10 );
                } else {
                    bet.sideBet = 0;
                }

                if ( Utilities.exists( packetData.LastRealWager.attributes.activePaylines ) ) {
                    bet.paylines = String( packetData.LastRealWager.attributes.activePaylines ).split( "," ).length;
                } else {
                    bet.paylines = config.paylines;
                }

                bet.paylineCost = ( ( config.paylineCost !== undefined ) ? config.paylineCost : bet.paylines );

                ASFClient.setBetSettings( ASFFreeGames.LAST_REAL_WAGER_OFFER_ID, bet );
            }

            /**
             * Pull in the array of free game offers associated to the user
             */
            if ( isRefreshPacket && Utilities.exists( packetData.Games ) && Utilities.exists( packetData.Games.FreeGame ) ) {
                this.serverTime = String( packetData.Games.attributes.serverTime );

                if ( packetData.Games.FreeGame.length === undefined ) {
                    packetData.Games.FreeGame = [packetData.Games.FreeGame];
                }

                if ( packetData.Games.FreeGame.length > 0 ) {
                    this.gameList = [];
                    this.gameMap = {};
                    for ( let freeGameData of packetData.Games.FreeGame ) {
                        let freeGameInfo = new AnvilFreeGameInfo();
                        freeGameInfo.parse( config, freeGameData );

                        this.gameList.push( freeGameInfo );
                        this.gameMap[freeGameInfo.id] = freeGameInfo;
                    }
                }
            } else if ( previousFreeGameData !== undefined ) {

                // Repopulate these arrays from what was read in the refresh packet
                this.gameList = previousFreeGameData.gameList;
                this.gameMap = previousFreeGameData.gameMap;
            }

            /**
             * Get the info of the free game in progress. Populate with the data that is available in the
             * above array, and validate as best you can whether the offer has been discarded or expired.
             */
            if ( Utilities.exists( packetData.CurrentGame ) ) {
                this.currentGame = new AnvilFreeGameInfo();
                this.currentGame.parse( config, packetData.CurrentGame );

                let freeGameInfo = this.gameMap[this.currentGame.id];
                if ( freeGameInfo === undefined ) {
                    this.currentGame.isDiscarded = ( this.currentGame.gamesRemaining > 0 );
                    this.currentGame.isExpired = true;
                } else {

                    // Fill in the blanks... This data isn't provided in "CurrentGame"; don't ask me why.
                    this.currentGame.name1 = freeGameInfo.name1;
                    this.currentGame.name2 = freeGameInfo.name2;

                    if ( this.currentGame.gamesAwarded === undefined ) {
                        this.currentGame.gamesAwarded = freeGameInfo.gamesAwarded;
                    }
                    if ( this.currentGame.creditType === undefined ) {
                        this.currentGame.creditType = freeGameInfo.creditType;
                    }

                    this.currentGame.endDate = freeGameInfo.endDate;
                    this.currentGame.maxCost = freeGameInfo.maxCost;

                    if ( !isRefreshPacket ) {

                        // And now back update the stats of the free game offer in the array
                        freeGameInfo.sumWinnings = this.currentGame.sumWinnings;
                        freeGameInfo.gamesRemaining = this.currentGame.gamesRemaining;
                        freeGameInfo.gamesPlayed = this.currentGame.gamesPlayed;
                        freeGameInfo.gamesAwarded = this.currentGame.gamesAwarded;
                        if ( this.currentGame.isDiscarded ) {
                            freeGameInfo.isDiscarded = true;
                        }
                        if ( this.currentGame.isExpired ) {
                            freeGameInfo.isExpired = true;
                        }
                    }
                }

                this.currentGame.isCompleted = ( this.currentGame.gamesRemaining <= 0 );

                if ( this.currentGame.isDiscarded || this.currentGame.isExpired ) {
                    this.currentGame.gamesRemaining = 0;
                }
            }
        }
    }
}