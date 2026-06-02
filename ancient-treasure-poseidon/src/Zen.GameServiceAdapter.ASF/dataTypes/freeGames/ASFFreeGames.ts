/// <reference path="../../interface/IASFDataContainer.ts" />
/// <reference path="../../enums/ASFCollections.ts" />
/// <reference path="ASFFreeGameInfo.ts" />

module Zen.GameServiceAdapter {

    /**
     * Collection of free games information parsed from an ASF packet
     */
    export class ASFFreeGames implements IASFDataContainer {

        /**
         * The "last real wager" key used to store bet settings
         */
        public static readonly LAST_REAL_WAGER_OFFER_ID: string = "LastRealWager";

        /**
         * The server responses's unique package ID
         */
        public readonly id: ASFCollection = ASFCollection.FREE_GAMES;

        /**
         * (Optional) The server time, as provided in the packet
         */
        public serverTime?: string;

        /**
         * The currently active free game
         */
        public currentGame: ASFFreeGameInfo;

        /**
         * All the other free games provided in the "Refresh" packet
         */
        public gameList: ASFFreeGameInfo[] = [];

        /**
         * All the other free games, in a dictionary keyed by offer ID
         */
        public gameMap: Dictionary<ASFFreeGameInfo> = {};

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
                bet.numCoins = parseInt( packetData.LastRealWager.attributes.coins, 10 );
                bet.paylines = config.paylines;
                bet.paylineCost = ( ( config.paylineCost !== undefined ) ? config.paylineCost : bet.paylines );

                // In this case, sideBet in the packet does not mean the sideBet value... it means the sideBetConstant 
                // which needs to be calculated into the actual sideBet
                const sideBetConstant = parseInt( packetData.LastRealWager.attributes.sideBet, 10 );
                const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
                const sideBet: number = ( Utilities.exists( sideBetSettings ) ?
                    sideBetSettings.calculateActualSideBet( bet, sideBetConstant ) : 0 );
                bet.sideBet = sideBet;

                ASFClient.setBetSettings( ASFFreeGames.LAST_REAL_WAGER_OFFER_ID, bet );
            }

            /**
             * Pull in the array of free game offers associated to the user
             */
            if ( isRefreshPacket && Utilities.exists( packetData.Games ) && Utilities.exists( packetData.Games.FreeGame ) ) {
                if ( packetData.Games.FreeGame.length === undefined ) {
                    packetData.Games.FreeGame = [packetData.Games.FreeGame];
                }

                if ( packetData.Games.FreeGame.length > 0 ) {
                    this.gameList = [];
                    this.gameMap = {};
                    for ( let freeGameData of packetData.Games.FreeGame ) {
                        let freeGameInfo = new ASFFreeGameInfo();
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
                this.currentGame = new ASFFreeGameInfo();
                this.currentGame.parse( config, packetData.CurrentGame );

                // HOTFIX : Do not pull the credit type from the CurrentGame node because it's innacurate most of the time
                // This is something that needs to be properly fixed in Veyron/ASF, but in the client we'd rather show no
                // information than wrong information.
                this.currentGame.creditType = undefined;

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
                        freeGameInfo.progSumWinnings = this.currentGame.progSumWinnings;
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

        /**
         * Retrieve a free game offer using the offer ID
         * @param offerId The free game's offer ID
         */
        public getOffer( offerId: string ): ASFFreeGameInfo {
            if ( ( offerId !== undefined ) && ( this.gameMap !== undefined ) ) {
                return this.gameMap[offerId];
            }
            return undefined;
        }

        /**
         * Remove a free games offer from the list
         * @param offerId The free game's offer ID to remove
         */
        public removeOffer( offerId: string ): boolean {
            let gameInfo = this.gameMap[offerId];

            if ( gameInfo !== undefined ) {
                delete this.gameMap[offerId];

                let index = this.gameList.indexOf( gameInfo );
                if ( index >= 0 ) {
                    this.gameList.splice( index, 1 );
                }
                return true;
            }

            return false;
        }
    }
}