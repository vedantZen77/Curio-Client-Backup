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
        /**
         * Parse the packet data and populate the free games collection.
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         * @param previousFreeGameData The previous free game data structure
         */
        public parse(config: ASFConfiguration, packetData: any, isRefreshPacket: boolean, previousFreeGameData?: ASFFreeGames): void {
            this.parseLastRealWager(config, packetData);
            this.parseFreeGameOffers(config, packetData, isRefreshPacket, previousFreeGameData);
            this.parseCurrentGame(config, packetData, isRefreshPacket);
        }

        /**
         * Parse the last real wager information and set bet settings.
         * @param config The ASF configuration
         * @param packetData The raw packet data
         */
        private parseLastRealWager(config: ASFConfiguration, packetData: any): void {
            if (Utilities.exists(packetData.LastRealWager)) {
                let bet = new ASFBet();
                bet.coinSize = parseInt(packetData.LastRealWager.attributes.chipSize, 10);
                bet.numCoins = parseInt(packetData.LastRealWager.attributes.numChips, 10);
                bet.sideBet = Utilities.exists(packetData.LastRealWager.attributes.sideBet)
                    ? parseInt(packetData.LastRealWager.attributes.sideBet, 10)
                    : 0;
                bet.paylines = Utilities.exists(packetData.LastRealWager.attributes.activePaylines)
                    ? String(packetData.LastRealWager.attributes.activePaylines).split(",").length
                    : config.paylines;
                bet.paylineCost = (config.paylineCost !== undefined) ? config.paylineCost : bet.paylines;
                ASFClient.setBetSettings(ASFFreeGames.LAST_REAL_WAGER_OFFER_ID, bet);
            }
        }

        /**
         * Parse the free game offers from the packet data and populate the game list and map.
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         * @param previousFreeGameData The previous free game data structure
         */
        private parseFreeGameOffers(config: ASFConfiguration, packetData: any, isRefreshPacket: boolean, previousFreeGameData?: ASFFreeGames): void {
            if (isRefreshPacket && Utilities.exists(packetData.Games) && Utilities.exists(packetData.Games.FreeGame)) {
                this.serverTime = String(packetData.Games.attributes.serverTime);
                if (packetData.Games.FreeGame.length === undefined) {
                    packetData.Games.FreeGame = [packetData.Games.FreeGame];
                }
                if (packetData.Games.FreeGame.length > 0) {
                    this.gameList = [];
                    this.gameMap = {};
                    for (let freeGameData of packetData.Games.FreeGame) {
                        let freeGameInfo = new AnvilFreeGameInfo();
                        freeGameInfo.parse(config, freeGameData);
                        this.gameList.push(freeGameInfo);
                        this.gameMap[freeGameInfo.id] = freeGameInfo;
                    }
                }
            } else if (previousFreeGameData !== undefined) {
                this.gameList = previousFreeGameData.gameList;
                this.gameMap = previousFreeGameData.gameMap;
            }
        }

        /**
         * Parse the current game information from the packet data and update the current game object.
         * @param config The ASF configuration
         * @param packetData The raw packet data
         * @param isRefreshPacket TRUE if the packet received is a "refresh" packet
         */
        private parseCurrentGame(config: ASFConfiguration, packetData: any, isRefreshPacket: boolean): void {
            if (Utilities.exists(packetData.CurrentGame)) {
                this.currentGame = new AnvilFreeGameInfo();
                this.currentGame.parse(config, packetData.CurrentGame);
                let freeGameInfo = this.gameMap[this.currentGame.id];
                if (freeGameInfo === undefined) {
                    this.currentGame.isDiscarded = (this.currentGame.gamesRemaining > 0);
                    this.currentGame.isExpired = true;
                } else {
                    this.currentGame.name1 = freeGameInfo.name1;
                    this.currentGame.name2 = freeGameInfo.name2;
                    if (this.currentGame.gamesAwarded === undefined) {
                        this.currentGame.gamesAwarded = freeGameInfo.gamesAwarded;
                    }
                    if (this.currentGame.creditType === undefined) {
                        this.currentGame.creditType = freeGameInfo.creditType;
                    }
                    this.currentGame.endDate = freeGameInfo.endDate;
                    this.currentGame.maxCost = freeGameInfo.maxCost;
                    if (!isRefreshPacket) {
                        freeGameInfo.sumWinnings = this.currentGame.sumWinnings;
                        freeGameInfo.gamesRemaining = this.currentGame.gamesRemaining;
                        freeGameInfo.gamesPlayed = this.currentGame.gamesPlayed;
                        freeGameInfo.gamesAwarded = this.currentGame.gamesAwarded;
                        if (this.currentGame.isDiscarded) {
                            freeGameInfo.isDiscarded = true;
                        }
                        if (this.currentGame.isExpired) {
                            freeGameInfo.isExpired = true;
                        }
                    }
                }
                this.currentGame.isCompleted = (this.currentGame.gamesRemaining <= 0);
                if (this.currentGame.isDiscarded || this.currentGame.isExpired) {
                    this.currentGame.gamesRemaining = 0;
                }
            }
        }
    }
}