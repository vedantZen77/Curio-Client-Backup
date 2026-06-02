/// <reference path="../enums/AnvilTokenType.ts" />
/// <reference path="../dataTypes/AnvilBetSettings.ts" />
/// <reference path="../dataTypes/AnvilGlobalState.ts" />
/// <reference path="../dataTypes/AnvilRespinInformation.ts" />
/// <reference path="../dataTypes/slots/AnvilSlotResult.ts" />
/// <reference path="../dataTypes/slots/AnvilTokenCollection.ts" />
/// <reference path="../dataTypes/freeGames/AnvilFreeGames.ts" />
/// <reference path="../dataTypes/bonusGames/AnvilBonusGameCollection.ts" />

module Zen.GameServiceAdapter {

    /**
     * Handler for generating the request XML for Anvil
     */
    export class AnvilSlotHandler extends ASFSlotHandler implements IPacketHandler {

        /**
         * The casted service configuration
         */
        protected _config: AnvilConfiguration;

        /**
         * The unique name of the handler
         */
        public readonly name: string = "AnvilSlotHandler";

        /**
         * The service adapter that the handler is related to
         */
        public readonly serviceType: string = "Anvil";

        /**
         * Parse a raw packet response. In this handler, this does nothing.
         * @param service the service making the request
         * @param parcel The packet request parcel
         */
        public processResponse(service: IGameService, parcel: PacketRequestParcel): void {
            const responseData = parcel.responseData;
            const packetResponse = this.parsePacketResponse(responseData);
            const isGetProgInfoPacket = (packetResponse.verb === ASFVerb.GET_PROG_INFO);
            const globalState = this.updateGlobalState(responseData, isGetProgInfoPacket);
            if (!Utilities.exists(responseData.Response)) return;

            let previousBetInfo = ASFClient.getContainer<AnvilBetSettings>(ASFCollection.BET_SETTINGS);
            let betInfo: AnvilBetSettings;
            let slotResult: AnvilSlotResult;
            let offerId: string;

            if (this.processProgressiveJackpots(responseData, isGetProgInfoPacket)) return;

            if (packetResponse.verb !== ASFVerb.REJECT_FREE_GAME) {
                this.processPurchaseOptions(responseData, packetResponse);
                betInfo = this.processBetInfo(responseData, packetResponse, previousBetInfo);
            }
            if (betInfo === undefined) {
                betInfo = ASFClient.getContainer<AnvilBetSettings>(ASFCollection.BET_SETTINGS);
            }

            let playerInfo = this.processPlayerInfo(responseData, packetResponse);
            offerId = this.processFreeGames(responseData, packetResponse);
            let bet = ((offerId !== undefined) ? ASFClient.getBetSettings(offerId) : betInfo.bet.clone());

            if (packetResponse.verb !== ASFVerb.REJECT_FREE_GAME) {
                slotResult = this.processSlotInfo(responseData, bet);
                this.processRespinInfo(responseData, bet, offerId);
                this.processBonusGames(responseData, slotResult);
            }

            this.processTokenAndProgress(responseData);
            this.analyzeGameState();

            const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue(
                Zen.Slots.BonusGameData.CURRENT_GAME
            );
            // console.log("Inside Anvil Slot Handler bonusGame - ", bonusGame);

            // console.log("Is bonusGame undefined - ", bonusGame === undefined);
            if (bonusGame === undefined) {
                if (slotResult !== undefined) {
                    slotResult.validateReelSets(this._config);
                }
            }
            this.adjustBetIfNeeded(packetResponse, offerId, slotResult, betInfo, bet);
            this.adjustBalance(packetResponse, playerInfo, slotResult);
        }

        private parsePacketResponse(responseData: any): ASFPacketResponse {
            let packetResponse: ASFPacketResponse = new ASFPacketResponse();
            packetResponse.parse(this._config, responseData);
            ASFClient.addContainer(packetResponse);
            return packetResponse;
        }

        private updateGlobalState(responseData: any, isGetProgInfoPacket: boolean): AnvilGlobalState {
            let previousGlobalState: AnvilGlobalState = ASFClient.getContainer<AnvilGlobalState>(ASFCollection.GLOBAL);
            let globalState: AnvilGlobalState = new AnvilGlobalState();
            globalState.parse(this._config, responseData);
            globalState.activeGameState = isGetProgInfoPacket ? previousGlobalState?.activeGameState : undefined;
            ASFClient.addContainer(globalState);
            return globalState;
        }

        private processProgressiveJackpots(responseData: any, isGetProgInfoPacket: boolean): boolean {
            if (this._config.featureInfo.hasProgressive && Utilities.exists(responseData.Response.Progressive)) {
                let previousJackpotData: ASFProgressiveCollection;
                if (!responseData.isRefreshPacket) {
                    previousJackpotData = AnvilClient.getContainer<ASFProgressiveCollection>(ASFCollection.PROGRESSIVE_JACKPOT);
                }
                let jackpotCollection = new ASFProgressiveCollection();
                jackpotCollection.parse(this._config, isGetProgInfoPacket, responseData.Response.Progressive, previousJackpotData);
                AnvilClient.addContainer(jackpotCollection);
                if (isGetProgInfoPacket) {
                    this.postProgressiveJackpotUpdate();
                    return true;
                }
            }
            return false;
        }

        private processPurchaseOptions(responseData: any, packetResponse: ASFPacketResponse): void {
            // console.log("[DEBUG] processPurchaseOptions called");
            // console.log("[DEBUG] hasPurchaseOptions:", this._config.featureInfo.hasPurchaseOptions);
            // console.log("[DEBUG] isRefreshPacket:", packetResponse.isRefreshPacket);
            // console.log("[DEBUG] responseData.Response:", responseData.Response);
            // console.log("[DEBUG] PurchaseOptions exists:", Utilities.exists(responseData.Response.PurchaseOptions));

            if (
                this._config.featureInfo.hasPurchaseOptions &&
                packetResponse.isRefreshPacket &&
                Utilities.exists(responseData.Response.PurchaseOptions)
            ) {
                // console.log("[DEBUG] Processing purchase options:", responseData.Response.PurchaseOptions);
                let purchaseOptions = new AnvilPurchaseObjectCollection();
                purchaseOptions.parse(this._config, responseData.Response.PurchaseOptions);
                ASFClient.addContainer(purchaseOptions);
                // console.log("[DEBUG] Purchase options added to container");
            } else {
                // console.log("[DEBUG] Purchase options NOT processed - conditions not met");
                // console.log("[DEBUG] hasPurchaseOptions:", this._config.featureInfo.hasPurchaseOptions);
                // console.log("[DEBUG] isRefreshPacket:", packetResponse.isRefreshPacket);
                // console.log("[DEBUG] PurchaseOptions exists:", Utilities.exists(responseData.Response.PurchaseOptions));
            }
        }

        private processBetInfo(responseData: any, packetResponse: ASFPacketResponse, previousBetInfo: AnvilBetSettings): AnvilBetSettings {
            // console.log("[DEBUG] processBetInfo called");
            // console.log("[DEBUG] isRefreshPacket:", packetResponse.isRefreshPacket);
            // console.log("[DEBUG] responseData.Response.Bet:", responseData.Response.Bet);

            if (Utilities.exists(responseData.Response.Bet) && packetResponse.isRefreshPacket) {
                // console.log("[DEBUG] Bet attributes:", responseData.Response.Bet.attributes);
                // console.log("[DEBUG] chipSize:", responseData.Response.Bet.attributes.chipSize);
                // console.log("[DEBUG] numChips:", responseData.Response.Bet.attributes.numChips);

                let betInfo = new AnvilBetSettings();
                betInfo.parse(this._config, responseData.Response.Bet, previousBetInfo);

                // console.log("[DEBUG] Parsed bet size:", betInfo.bet.betSize);
                // console.log("[DEBUG] Previous bet size:", previousBetInfo?.bet?.betSize);

                // Check if this is a feature buy response and reset bet size
                const featureBuyIndex = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
                if (featureBuyIndex !== undefined) {
                    // console.log("[DEBUG] Feature buy response detected, resetting bet size");
                    const originalBetSize = Zen.DataManager.getValue<number>(Zen.Slots.BetData.ORIGINAL_BET);
                    if (originalBetSize !== undefined) {
                        // Reset the bet size to original value
                        const originalBet = new ASFBet();
                        originalBet.coinSize = previousBetInfo.bet.coinSize;
                        originalBet.numCoins = previousBetInfo.bet.numCoins;
                        originalBet.paylines = previousBetInfo.bet.paylines;
                        originalBet.paylineCost = previousBetInfo.bet.paylineCost;
                        originalBet.sideBet = previousBetInfo.bet.sideBet;
                        // betSize is calculated automatically from coinSize * numCoins * paylineCost
                        originalBet.purchaseOptionIndex = undefined;
                        betInfo.bet = originalBet;
                        // console.log("[DEBUG] Reset bet size from", betInfo.bet.betSize, "to", originalBetSize);
                        Zen.DataManager.setValue(Zen.Slots.BetData.ORIGINAL_BET, undefined);
                    }
                }

                let shouldPost: boolean = this._config.postPurchaseBetUpdates;
                if (shouldPost) {
                    // betInfo.bet.purchaseOptionIndex = Zen.NumberUtilities.parseInt(responseData.Response.Purchase?.attributes?.id, 10);
                }
                DataManager.setValue(Zen.Slots.BetData.OFFER_ID, undefined);
                ASFClient.setBetSettings(undefined, betInfo.bet);
                ASFClient.addContainer(betInfo);
                return betInfo;
            }
            return undefined;
        }

        private processPlayerInfo(responseData: any, packetResponse: ASFPacketResponse): ASFPlayerData {
            let playerInfo = ASFClient.getContainer<ASFPlayerData>(ASFCollection.PLAYER_DATA);
            if (Utilities.exists(responseData.Response.Player)) {
                let oldPlayerInfo = playerInfo;
                playerInfo = new ASFPlayerData();
                playerInfo.parse(this._config, responseData.Response.Player, packetResponse.isRefreshPacket, oldPlayerInfo);
                if (isNaN(playerInfo.totalWin)) {
                    if (Utilities.exists(responseData.Response?.Financial?.attributes?.totalWin)) {
                        playerInfo.totalWin = parseInt(responseData.Response.Financial.attributes.totalWin, 10);
                    } else {
                        playerInfo.totalWin = 0;
                    }
                }
                ASFClient.addContainer(playerInfo);
                if (playerInfo.transNumber !== undefined) {
                    Zen.DataManager.setValue(Zen.Slots.GameServiceData.TRANSACTION_ID, playerInfo.transNumber);
                }
            }
            return playerInfo;
        }

        private processFreeGames(responseData: any, packetResponse: ASFPacketResponse): string {
            let offerId: string;
            if (Utilities.exists(responseData.Response.FreeGames)) {
                let freeGames = new AnvilFreeGames();
                let oldFreeGames = ASFClient.getContainer<AnvilFreeGames>(ASFCollection.FREE_GAMES);
                freeGames.parse(this._config, responseData.Response.FreeGames, packetResponse.isRefreshPacket, oldFreeGames);
                ASFClient.addContainer(freeGames);
                if (freeGames.currentGame !== undefined) {
                    offerId = freeGames.currentGame.id;
                    if (packetResponse.isRefreshPacket) {
                        if (freeGames.currentGame.bet === undefined) {
                            let fgBet = ASFClient.getBetSettings(undefined);
                            ASFClient.setBetSettings(offerId, fgBet);
                        }
                        Zen.DataManager.setValue(Zen.Slots.BetData.OFFER_ID, offerId);
                    }
                }
            }
            return offerId;
        }

        private processSlotInfo(responseData: any, bet: any): AnvilSlotResult {
            let slotResult: AnvilSlotResult;
            if (Utilities.exists(responseData.Response.Slot)) {
                slotResult = new AnvilSlotResult();
                slotResult.parse(this._config, bet, responseData.Response);
                ASFClient.addContainer(slotResult);
            }
            return slotResult;
        }

        private processRespinInfo(responseData: any, bet: any, offerId: string): void {
            if (
                this._config.areRespinsEnabled &&
                (this._config.featureInfo.reelBetMode !== undefined) &&
                Utilities.exists(responseData.Response) &&
                (offerId === undefined)
            ) {
                let respinInfo = new AnvilRespinInformation();
                respinInfo.parse(this._config, bet, responseData.Response);
                ASFClient.addContainer(respinInfo);
            } else {
                ASFClient.removeContainer(ASFCollection.RESPIN_INFO);
            }
            ASFClient.removeContainer(ASFCollection.TRIGGER_CONDITIONS);
        }

        private processBonusGames(responseData: any, slotResult: AnvilSlotResult): void {
            // console.log("Inside AnvilSlotHandler processBonusGames function - ", responseData);
            // console.log("Slot Result - ", slotResult);
            if (this._config.featureInfo.hasBonusGame) {
                let bonusCollection = new AnvilBonusGameCollection();
                const bonusGameStages = [];
                for (const stageData of (responseData.Response.Slot?.Stage ?? [])) {
                    if (stageData.Bonus) {
                        bonusGameStages.push(stageData);
                    }
                }
                if (bonusGameStages.length > 0) {
                    bonusCollection.parse(this._config, bonusGameStages, responseData.isRefreshPacket, slotResult);
                    ASFClient.addContainer(bonusCollection);
                } else {
                    ASFClient.removeContainer(ASFCollection.BONUS_GAMES);
                }
            } else {
                ASFClient.removeContainer(ASFCollection.BONUS_GAMES);
            }
        }

        private processTokenAndProgress(responseData: any): void {
            let managerCollection = new AnvilTokenCollection();
            if (Utilities.exists(responseData.Response.Tokens)) {
                managerCollection.parse(this._config, responseData.Response.Tokens, AnvilTokenType.DEFAULT);
            }
            if (Utilities.exists(responseData.Response.InGameProgress)) {
                managerCollection.parse(this._config, responseData.Response.InGameProgress, AnvilTokenType.IN_GAME_PROGRESS);
            }
            if (managerCollection.tokenCount > 0) {
                ASFClient.addContainer(managerCollection);
            } else {
                ASFClient.removeContainer(ASFCollection.TOKEN_MANAGER);
            }
        }

        /**
         * Get the XML for a bonus pick request
         * @param parcel The request parcel
         */
        protected sendRequestBonusPick(parcel: PacketRequestParcel): string {
            let requestData: Zen.Slots.BonusPickRequest = (parcel.requestData as Zen.Slots.BonusPickRequest);

            if (!(requestData instanceof Zen.Slots.BonusPickRequest)) {
                throw new Error("AnvilSlotHandler.sendRequestBonusPick : requestData not provided!");
            }
            if (!this._config.featureInfo.hasBonusGame) {
                throw new Error("AnvilSlotHandler.sendRequestBonusPick : Game does not support a bonus game!");
            }

            // use the override if it is set, otherwise fallback to the default
            const nameAttribute = this._config.packetAttributeOverrides?.["bonusRequestName"] ?? "bonusName";

            let requestXml: string =
                `<Request verbex="Bonus" ` +
                ((requestData.bonusGame !== undefined) ? (`${nameAttribute}="${String(requestData.bonusGame)}" `) : "") +
                ((requestData.item !== undefined) ? (`id="${String(requestData.item)}" `) : "") +
                "/>";
            return requestXml;
        }

        /**
         * Get the XML for a free spin request
         * @param parcel The request parcel
         */
        protected sendRequestRespin(parcel: PacketRequestParcel): string {
            let requestData = parcel.requestData;

            if (requestData === undefined) {
                throw new Error("AnvilSlotHandler.sendRequestRespin : requestData not provided!");
            }
            if (this._config.featureInfo.reelBetMode === undefined) {
                throw new Error("AnvilSlotHandler.sendRequestRespin : Game does not support ReelBet respins!");
            }

            let requestXml: string;
            switch (this._config.featureInfo.reelBetMode) {
                case ASFReelBetMode.LOCKING:
                    requestXml =
                        "<Request verbex=\"ReelLock\" " +
                        "reels=\"" + String(requestData) + "\" " +
                        (this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "") +
                        "/>";
                    break;
                default:
                    requestXml = super.sendRequestRespin(parcel);
                    break;
            }

            return requestXml;
        }

        /**
         * Get the XML for the current progressive jackpots
         * @param parcel The request parcel
         */
        protected sendProgressiveInfoRequest(parcel: PacketRequestParcel): string {

            const jackpotInfo = ASFClient.getContainer<ASFProgressiveCollection>(ASFCollection.PROGRESSIVE_JACKPOT);
            if (jackpotInfo === undefined) {
                throw new Error("AnvilSlotHandler.sendProgressiveInfoRequest: No jackpot information provided in refresh");
            }

            let requestXml: string = "<Request verbex=\"GetProgInfo\"><Progressive>";

            for (let jackpot of jackpotInfo.jackpots) {
                requestXml += "<JackpotArray " +
                    "gamePayId=\"" + String(jackpot.uniqueId) + "\" " +
                    "chipsizes=\"" + String(jackpot.chipSize) + "\" />";
            }

            requestXml += "</Progressive></Request>";

            return requestXml;
        }

        private adjustBetIfNeeded(packetResponse: ASFPacketResponse, offerId: string, slotResult: AnvilSlotResult, betInfo: AnvilBetSettings, bet: any): void {
            if (packetResponse.isRefreshPacket) {
                if (
                    (offerId === undefined) &&
                    ((slotResult?.slotState === ASFSlotState.NORMAL_SPINMODE) || (slotResult?.slotState === ASFSlotState.FREESPIN_MODE_COMPLETE))
                ) {
                    const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>(ASFCollection.SIDE_BET_SETTINGS);
                    const sideBet: number = (Utilities.exists(sideBetSettings) ? sideBetSettings.calculateActualSideBet(bet, sideBetSettings.currentConstant) : 0);
                    let checkBet = betInfo.findBetByValue(bet.betSize, sideBet, false);
                    if (
                        Utilities.exists(checkBet) &&
                        ((checkBet.coinSize !== bet.coinSize) || (checkBet.numCoins !== bet.numCoins))
                    ) {
                        bet = checkBet.clone();
                        if (betInfo) {
                            betInfo.bet = checkBet.clone();
                        }
                        ASFClient.setBetSettings(undefined, bet);
                    }
                }
                Message.postPriority(Zen.Slots.FinancialMessage.BET_CHANGED, bet);
            }
        }

        /**
         * Adds the XML attributes for the purchase option
         * @param parcel The request parcel
         */
        protected addPurchaseOptionAttributes(parcel: PacketRequestParcel): string {

            Zen.assert(parcel.requestData !== undefined, "AnvilSlotHandler: Purchase spin type requested, but no id is supplied");

            // Extract the ID from the option object
            let optionId: string;
            if (typeof parcel.requestData === 'object' && parcel.requestData.id !== undefined) {
                // If it's an option object, extract the id
                optionId = String(parcel.requestData.id);
            } else {
                // If it's already just the ID, use it directly
                optionId = String(parcel.requestData);
            }

            return `id="${optionId}" `;
        }

        /**
         * Returns the current data that will be used by compareGameStates
         * @param globalState the current AnvilGlobalState
         * @returns the compareData object
         */
        protected getGameStateCompareData(globalState: AnvilGlobalState): any {
            const slotData = ASFClient.getContainer<AnvilSlotResult>(ASFCollection.SLOT_RESULTS);

            // add the raw stages data to the compareData object for so it can have explicit criteria per stage
            return { ...super.getGameStateCompareData(globalState), stages: slotData.stages };
        }

        private adjustBalance(packetResponse: ASFPacketResponse, playerInfo: ASFPlayerData, slotResult: AnvilSlotResult): void {
            if (playerInfo && slotResult) {
                Zen.DataManager.setValue(Zen.Slots.FinancialData.BALANCE_PACKET, playerInfo.balance);
                if (packetResponse.isRefreshPacket) {
                    Zen.DataManager.setValue(Zen.Slots.FinancialData.BALANCE, playerInfo.balance);
                }
            }
        }

        /**
         * Scan the defined game states to see which one matches
         * @param compareData The data to compare to
         */
        protected compareGameStates(compareData: any): ASFGameStateDefinition {
            const slotData = ASFClient.getContainer<AnvilSlotResult>(ASFCollection.SLOT_RESULTS);
            let currentStage = slotData.stages[slotData.currentStage];

            compareData.slotState = currentStage.slotState;
            compareData.currentStage = slotData.currentStage;
            compareData.nextStage = slotData.nextStage;
            if (compareData.nextReelSet === undefined) {
                compareData.nextReelSet = compareData.reelSet;
            }

            for (const stageName of Object.keys(slotData.stages)) {
                const stage = slotData.stages[stageName];
                if ((stage.freeSpinsAwarded !== undefined) && (stage.freeSpinsAwarded > 0)) {
                    compareData.freeSpinsAwarded = stage.freeSpinsAwarded;
                    compareData.freeSpinsRemaining = stage.freeSpinsRemaining;
                    break;
                }
            }

            return super.compareGameStates(compareData);
        }
    }
}