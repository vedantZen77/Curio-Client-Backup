/// <reference path="../interface/IASFDataContainer.ts" />
/// <reference path="../dataTypes/ASFBetSettings.ts" />
/// <reference path="../dataTypes/ASFPlayerData.ts" />
/// <reference path="../dataTypes/ASFTriggerConditionCollection.ts" />
/// <reference path="../dataTypes/progressives/ASFProgressiveCollection.ts" />
/// <reference path="../enums/ASFCurrencyType.ts" />
/// <reference path="../enums/ASFUserType.ts" />
/// <reference path="../../Zen.Slots/src/dataTypes/packets/bonusGame/freeSpinsChoiceRequest.ts" />

module Zen.GameServiceAdapter {

    /**
     * Handler for generating the request XML for ASF
     */
    export class ASFSlotHandler implements IPacketHandler {

        /**
         * The service configuration
         */
        protected _config: ASFConfiguration;

        /**
         * The unique name of the handler
         */
        public readonly name: string = "ASFSlotHandler";

        /**
         * The service adapter that the handler is related to
         */
        public readonly serviceType: string = "ASF";

        /**
         * Create new instance of ASFSlotHandler
         */
        public constructor(config: ASFConfiguration) {
            this._config = config;
            // console.log("[DEBUG] ASFSlotHandler constructor this.config - ", this._config)
        }

        /**
         * Generate a packet request specific to the integration
         * @param service the service making the request
         * @param parcel The packet request parcel
         * @returns the raw packet request appropriate for the integration
         */
        public generateRequest(service: IGameService, parcel: PacketRequestParcel): any {
            let requestXml: string;

            switch (parcel.requestType) {
                case ASFVerb.SPIN:
                case ASFVerb.PURCHASE:
                    requestXml = this.sendRequestSpin(parcel);
                    break;
                case ASFVerb.FREE_SPIN:
                    requestXml = this.sendRequestFreeSpin(parcel);
                    break;
                case ASFVerb.RESPIN:
                    requestXml = this.sendRequestRespin(parcel);
                    break;
                case ASFVerb.REFRESH:
                    requestXml = this.sendRequestRefresh(parcel);
                    break;
                case ASFVerb.BONUS_PICK:
                    requestXml = this.sendRequestBonusPick(parcel);
                    break;
                case ASFVerb.FREE_SPINS_CHOICE:
                    requestXml = this.sendRequestFreeSpinsChoice(parcel);
                    break;
                case ASFVerb.REJECT_FREE_GAME:
                    requestXml = this.sendRejectFreeGameOffer(parcel);
                    break;
                case ASFVerb.GET_PROG_INFO:
                    requestXml = this.sendProgressiveInfoRequest(parcel);
                    break;
                default:
                    throw new Error("ASFSlotHandler.generateRequest: Unknown request type - " + String(parcel.requestType));
            }

            let verb: string = "AdvSlot";
            let verbex: string = parcel.requestType;

            if (parcel.requestType === ASFVerb.PURCHASE) {
                // Feature buy requests: keep verb as "AdvSlot" and set verbex to "Purchase"
                verbex = "Purchase";
            }

            const packetReq: any = {
                basePkt: requestXml,
                gotResponse: false,
                pktAttributes: { version: this._config.packetVersion },
                verb,
            };

            if (verbex !== undefined) {
                packetReq.verbex = verbex;
            }

            // Log Purchase requests for debugging
            // if (parcel.requestType === ASFVerb.PURCHASE) {
            //     // console.log("[ASFSlotHandler][PURCHASE] Generated request XML:", requestXml);
            //     // console.log("[ASFSlotHandler][PURCHASE] Packet request:", {
            //     //     verb: packetReq.verb,
            //     //     verbex: packetReq.verbex,
            //     //     version: packetReq.pktAttributes.version,
            //     //     basePkt: packetReq.basePkt
            //     // });
            // }

            return packetReq;
        }

        /**
         * Parse a raw packet response. In this handler, this does nothing.
         * @param service the service making the request
         * @param parcel The packet request parcel
         */
        public processResponse(service: IGameService, parcel: PacketRequestParcel): void {
            let config = (service as ASFClient).configuration;

            let responseData = parcel.responseData;

            // Raw packet response
            let packetResponse: ASFPacketResponse = new ASFPacketResponse();
            packetResponse.parse(config, responseData);
            if (packetResponse.verb !== ASFVerb.GET_PROG_INFO) {
                ASFClient.addContainer(packetResponse);
            }

            let jackpotCollection: ASFProgressiveCollection;

            if (Utilities.exists(responseData.Response)) {

                // Global state
                const lastGlobalState: ASFGlobalState = ASFClient.getContainer<ASFGlobalState>(ASFCollection.GLOBAL);
                let globalState: ASFGlobalState;

                if (Utilities.exists(responseData.Response.Framework)) {
                    globalState = new ASFGlobalState();
                    globalState.parse(config, responseData);
                } else {
                    globalState = lastGlobalState;
                }

                if (packetResponse.verb !== ASFVerb.GET_PROG_INFO) {
                    globalState.isRefresh = packetResponse.isRefreshPacket;
                } else if (Utilities.exists(lastGlobalState)) {
                    globalState.isRefresh = lastGlobalState.isRefresh;
                } else {
                    globalState.isRefresh = true;
                }

                globalState.activeGameState = undefined;
                ASFClient.addContainer(globalState);

                // Progressive jackpots
                if (
                    this._config.featureInfo.hasProgressive &&
                    Utilities.exists(responseData.Response.Progressive)
                ) {
                    let previousJackpotData: ASFProgressiveCollection;
                    let isGetProgInfoPacket = (packetResponse.verb === ASFVerb.GET_PROG_INFO);

                    if (!responseData.isRefreshPacket) {
                        previousJackpotData = ASFClient.getContainer<ASFProgressiveCollection>(ASFCollection.PROGRESSIVE_JACKPOT);
                    }

                    jackpotCollection = new ASFProgressiveCollection();
                    jackpotCollection.parse(config, isGetProgInfoPacket, responseData.Response.Progressive, previousJackpotData);
                    ASFClient.addContainer(jackpotCollection);

                    if (isGetProgInfoPacket) {
                        this.postProgressiveJackpotUpdate();
                        return;
                    }
                }

                let previousBetInfo: ASFBetSettings = ASFClient.getContainer<ASFBetSettings>(ASFCollection.BET_SETTINGS);
                let betInfo: ASFBetSettings;
                let slotResult: ASFSlotResult;

                if (packetResponse.verb !== ASFVerb.REJECT_FREE_GAME) {

                    // Bet info
                    if (Utilities.exists(responseData.Response.Bet)) {
                        betInfo = new ASFBetSettings();
                        betInfo.parse(config, responseData.Response.Bet, previousBetInfo);

                        if (
                            this._config.featureInfo.hasSideBet &&
                            packetResponse.isRefreshPacket &&
                            Utilities.exists(responseData.Response.Bet.SideBet)
                        ) {
                            let sideBetInfo = new ASFSideBetSettings();
                            sideBetInfo.parse(config, responseData.Response.Bet.SideBet);

                            if (sideBetInfo.currentConstant !== 0) {
                                betInfo.bet.sideBet = sideBetInfo.calculateActualSideBet(betInfo.bet, sideBetInfo.currentConstant);
                            }

                            ASFClient.addContainer(sideBetInfo);
                        }

                        DataManager.setValue(Zen.Slots.BetData.OFFER_ID, undefined);

                        betInfo.originalBet = betInfo.bet.clone();
                        ASFClient.setBetSettings(undefined, betInfo.bet);

                        ASFClient.addContainer(betInfo);
                    }
                }

                if (betInfo === undefined) {
                    betInfo = ASFClient.getContainer<ASFBetSettings>(ASFCollection.BET_SETTINGS);
                }

                // Player info
                let playerInfo = ASFClient.getContainer<ASFPlayerData>(ASFCollection.PLAYER_DATA);

                if (Utilities.exists(responseData.Response.Player)) {
                    let oldPlayerInfo = playerInfo;

                    playerInfo = new ASFPlayerData();
                    playerInfo.parse(config, responseData.Response.Player, packetResponse.isRefreshPacket, oldPlayerInfo);

                    ASFClient.addContainer(playerInfo);

                    if (playerInfo.transNumber !== undefined) {
                        Zen.DataManager.setValue(Zen.Slots.GameServiceData.TRANSACTION_ID, playerInfo.transNumber);
                    }
                }

                let offerId: string;

                // Free Games
                if (Utilities.exists(responseData.Response.FreeGames)) {
                    let freeGames = new ASFFreeGames();
                    let oldFreeGames = ASFClient.getContainer<ASFFreeGames>(ASFCollection.FREE_GAMES);
                    freeGames.parse(config, responseData.Response.FreeGames, packetResponse.isRefreshPacket, oldFreeGames);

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

                let bet = ((offerId !== undefined) ? ASFClient.getBetSettings(offerId) : betInfo.bet.clone());

                if (packetResponse.verb !== ASFVerb.REJECT_FREE_GAME) {

                    // Slot info
                    if (Utilities.exists(responseData.Response.Slot)) {
                        slotResult = new ASFSlotResult();
                        slotResult.parse(config, bet, playerInfo, responseData.Response);
                        ASFClient.addContainer(slotResult);
                    } else {
                        slotResult = ASFClient.getContainer<ASFSlotResult>(ASFCollection.SLOT_RESULTS);
                        if (Utilities.exists(slotResult) && Utilities.exists(playerInfo)) {
                            slotResult.totalWinAmount = playerInfo.totalWin;
                        }
                    }

                    // Extended spin styles
                    if (
                        Utilities.exists(responseData.Response.Slot) &&
                        Utilities.exists(responseData.Response.Slot.ExtendedSpinStyles)
                    ) {
                        let extendedSpinStyleCollection = new ASFExtendedSpinStyleCollection();
                        extendedSpinStyleCollection.parse(config, responseData.Response.Slot.ExtendedSpinStyles);
                        ASFClient.addContainer(extendedSpinStyleCollection);
                    } else {
                        ASFClient.removeContainer(ASFCollection.EXTENDED_SPIN_STYLES);
                    }

                    // Respin/ReelBet info
                    if (
                        config.areRespinsEnabled &&
                        (config.featureInfo.reelBetMode !== undefined) &&
                        Utilities.exists(responseData.Response.Slot) &&
                        (offerId === undefined)
                    ) {
                        let respinInfo = new ASFRespinInformation();
                        respinInfo.parse(config, bet, responseData.Response);
                        ASFClient.addContainer(respinInfo);
                    } else {
                        ASFClient.removeContainer(ASFCollection.RESPIN_INFO);
                    }

                    // Triggered conditions and effects
                    if (Utilities.exists(responseData.Response.TriggerConditions)) {
                        let conditionCollection = new ASFTriggerConditionCollection();
                        conditionCollection.parse(config, responseData);
                        ASFClient.addContainer(conditionCollection);
                    } else {
                        ASFClient.removeContainer(ASFCollection.TRIGGER_CONDITIONS);
                    }

                    // Miscellaneous Info
                    let miscellaneousCollection = new ASFMiscellaneousCollection();
                    miscellaneousCollection.parse(config, responseData.Response);
                    ASFClient.addContainer(miscellaneousCollection);
                }

                // Token Managers
                if (Utilities.exists(responseData.Response.TokenManagers)) {
                    let managerCollection = new ASFTokenManagerCollection();
                    managerCollection.parse(config, responseData.Response.TokenManagers);
                    ASFClient.addContainer(managerCollection);
                } else {
                    ASFClient.removeContainer(ASFCollection.TOKEN_MANAGER);
                }

                // Wager Token Managers
                if (Utilities.exists(responseData.Response.WagerTokenManagers)) {
                    let wagerTokenCollection = new ASFWagerTokenManagerCollection();
                    wagerTokenCollection.parse(config, responseData.Response.WagerTokenManagers);
                    ASFClient.addContainer(wagerTokenCollection);
                } else {
                    ASFClient.removeContainer(ASFCollection.WAGER_TOKEN_MANAGER);
                }

                // Bonus games
                if (
                    this._config.featureInfo.hasBonusGame &&
                    Utilities.exists(responseData.Response.BonusGames)
                ) {
                    let bonusCollection = new ASFBonusGameCollection();
                    bonusCollection.parse(config, responseData.Response.BonusGames, responseData.isRefreshPacket);
                    ASFClient.addContainer(bonusCollection);
                } else {
                    ASFClient.removeContainer(ASFCollection.BONUS_GAMES);
                }

                // AwardedExtraWins
                if (Utilities.exists(responseData.Response.AwardedExtraWins)) {
                    let extraWinCollection = new ASFExtraWinCollection();
                    extraWinCollection.parse(config, "AwardedExtraWins", bet, responseData.Response.AwardedExtraWins);
                    ASFClient.addContainer(extraWinCollection);
                } else {
                    ASFClient.removeContainer(ASFCollection.EXTRA_WINS);
                }

                // Determine the game state
                this.analyzeGameState();

                // If about to do a base game spin, recalculate bet to a valid one
                // This has to happen AFTER all the calculations above
                if (packetResponse.isRefreshPacket) {
                    if (
                        (offerId === undefined) &&
                        (
                            (slotResult.slotState === ASFSlotState.NORMAL_SPINMODE) ||
                            (slotResult.slotState === ASFSlotState.FREESPIN_MODE_COMPLETE)
                        )
                    ) {
                        const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>(ASFCollection.SIDE_BET_SETTINGS);
                        const sideBet: number = (Utilities.exists(sideBetSettings) ?
                            sideBetSettings.calculateActualSideBet(bet, sideBetSettings.currentConstant) : 0);

                        let checkBet = betInfo.findBetByValue(bet.betSize, sideBet, false);
                        if (
                            Utilities.exists(checkBet) &&
                            (
                                (checkBet.coinSize !== bet.coinSize) ||
                                (checkBet.numCoins !== bet.numCoins) ||
                                (checkBet.sideBet !== sideBet)
                            )
                        ) {
                            bet = checkBet.clone();
                            bet.sideBet = sideBet;

                            if (betInfo) {
                                betInfo.bet = bet.clone();
                            }

                            ASFClient.setBetSettings(undefined, bet);
                        }
                    }
                    Message.postPriority(Zen.Slots.FinancialMessage.BET_CHANGED, bet);
                }

                // Balance adjustment
                if (playerInfo) {
                    Zen.DataManager.setValue(Zen.Slots.FinancialData.BALANCE_PACKET, playerInfo.balance);

                    if (packetResponse.isRefreshPacket) {
                        Zen.DataManager.setValue(Zen.Slots.FinancialData.BALANCE, playerInfo.balance);
                    }
                }

                // Post a progressive jackpot update
                this.postProgressiveJackpotUpdate();
            }
        }

        /**
         * Get the XML for a spin request
         * @param parcel The request parcel
         */
        protected sendRequestSpin(parcel: PacketRequestParcel): string {

            let offerId = DataManager.getValue<string>(Zen.Slots.BetData.OFFER_ID);
            let bet = ASFClient.getBetSettings(offerId);
            if (!bet) {
                throw new Error("ASFSlotHandler.sendRequestSpin : No bet settings!");
            }

            let paylineStr = "";
            if (this._config.gameType === ASFGameType.LINES) {
                for (let i = 0; i < bet.paylines; i++) {
                    if (paylineStr !== "") {
                        paylineStr += ",";
                    }
                    paylineStr += String(i);
                }
            } else {
                paylineStr = "0";
            }

            let betSettings = ASFClient.getContainer<ASFBetSettings>(ASFCollection.BET_SETTINGS);
            betSettings.lastKnownWager = bet.betSize;

            const verb = parcel.requestType;
            let requestXml: string = "<Request " +
                (verb === ASFVerb.PURCHASE ? "verbex=\"Purchase\" " : "verbex=\"" + verb + "\" ") +
                "chipSize=\"" + String(bet.coinSize) + "\" " +
                "numChips=\"" + String(bet.numCoins) + "\" " +
                "activePaylines=\"" + paylineStr + "\" ";

            if (parcel.requestType === ASFVerb.PURCHASE) {
                requestXml += this.addPurchaseOptionAttributes(parcel);
            }

            if (this._config.featureInfo.hasSideBet) {
                const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>(ASFCollection.SIDE_BET_SETTINGS);
                if (!sideBetSettings) {
                    throw new Error("ASFSlotHandler.sendRequestSpin: No available side bet settings");
                }

                const constant = sideBetSettings.calculateConstant(bet, bet.sideBet);

                requestXml += "sideBetConstant=\"" + String(constant) + "\" ";
            }

            if (offerId) {
                let fgOffer = offerId.split("-");

                requestXml +=
                    "offerId=\"" + fgOffer[0] + "\" " +
                    "instanceId=\"" + fgOffer[1] + "\" ";
            }

            // TODO: Is this allowed in free games?
            if (this._config.featureInfo.hasProgressive) {
                const jackpotInfo = ASFClient.getContainer<ASFProgressiveCollection>(ASFCollection.PROGRESSIVE_JACKPOT);
                if (jackpotInfo !== undefined) {
                    let jackpotList: string[] = [];
                    let gamePayList: string[] = [];

                    for (let jackpot of jackpotInfo.jackpots) {
                        if (jackpot.userCanPlay) {
                            jackpotList.push(jackpot.jackpotNumber);
                            gamePayList.push(jackpot.uniqueId);
                        }
                    }

                    if (jackpotList.length > 0) {
                        requestXml +=
                            "jackpotNumbers=\"" + jackpotList.join(",") + "\" " +
                            "gamePayIds=\"" + gamePayList.join(",") + "\" ";
                    }
                }
            }

            const antiBetModeValue: number | undefined = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE );
            const antiBetMode: number = ( antiBetModeValue === 1 ) ? 1 : 0;
            // Zen.Diagnostics.log( `[SpinRequest] AntiBet mode value from DataManager = ${ antiBetModeValue }, using mode = ${ antiBetMode }` );

            // For PURCHASE requests, mode should be 0 (previously empty string), otherwise use antiBetMode
            const modeValue: string = (parcel.requestType === ASFVerb.PURCHASE) ? "0" : String( antiBetMode );

            requestXml +=
                "mode=\"" + modeValue + "\" " +
                (this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "") +
                "/>";

            return requestXml;
        }

        /**
         * Get the XML for a free spin request
         * @param parcel The request parcel
         */
        protected sendRequestFreeSpin(parcel: PacketRequestParcel): string {
            let requestXml: string =
                "<Request verbex=\"FreeSpin\" " +
                (this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "") +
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
                throw new Error("RecodeSlotHandler.sendRequestRespin : requestData not provided!");
            }

            const respinCosts: Zen.Slots.IRespinCost[] = Zen.DataManager.getValue(Zen.Slots.SlotData.RESPIN_COSTS);
            if (respinCosts) {
                let betSettings = ASFClient.getContainer<ASFBetSettings>(ASFCollection.BET_SETTINGS);
                betSettings.lastKnownWager = respinCosts[Number(requestData)].cost;
            }

            let requestXml: string =
                "<Request verbex=\"Respin\" " +
                "reelId=\"" + String(requestData) + "\" " +
                (this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "") +
                "/>";
            return requestXml;
        }

        /**
         * Get the XML for a refresh request
         * @param parcel The request parcel
         */
        protected sendRequestRefresh(parcel: PacketRequestParcel): string {
            let requestXml: string =
                "<Request verbex=\"Refresh\" " +
                (this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "") +
                "/>";
            return requestXml;
        }

        /**
         * Get the XML for a bonus pick request
         * @param parcel The request parcel
         */
        protected sendRequestBonusPick(parcel: PacketRequestParcel): string {
            let itemId: string;

            if (parcel.requestData instanceof Zen.Slots.BonusPickRequest) {
                itemId = String((parcel.requestData as Zen.Slots.BonusPickRequest).item);
            } else {
                // Provided for backward compatibility and simplicity's sake, since ASF doesn't need or
                // use the bonus game's name to reference what the pick is for.
                itemId = String(parcel.requestData);
            }

            let requestXml: string =
                "<Request verbex=\"BonusPick\" item=\"" + itemId + "\" />";
            return requestXml;
        }

        /**
         * Get the XML for a free spins choice request
         * @param parcel The request parcel
         */
        protected sendRequestFreeSpinsChoice(parcel: PacketRequestParcel): string {
            // This will be overridden in AnvilSlotHandler to format correctly
            let pickIndex: string = "0";

            if (parcel.requestData instanceof Zen.Slots.FreeSpinsChoiceRequest) {
                pickIndex = String((parcel.requestData as Zen.Slots.FreeSpinsChoiceRequest).pickIndex);
            } else {
                pickIndex = String(parcel.requestData);
            }

            let requestXml: string =
                "<Request verbex=\"FreeSpinsChoice\" pickIndex=\"" + pickIndex + "\" />";
            return requestXml;
        }

        /**
         * Get the XML for a free game reject/discard request
         * @param parcel The request parcel
         */
        protected sendRejectFreeGameOffer(parcel: PacketRequestParcel): string {

            if (parcel.callback === undefined) {
                throw new Error("ASFSlotHandler.sendRejectFreeGameOffer: Callback method is REQUIRED on RejectFreeGames request");
            }

            let offerId: string;

            if ((parcel.parameters !== undefined) && (parcel.parameters.length > 0)) {
                // TODO: This method should probably be deprecated since the ServiceManager now supports requestData being passed in.
                offerId = parcel.parameters[0];
            } else if (parcel.requestData !== undefined) {
                offerId = String(parcel.requestData);
            }

            if (offerId === undefined) {
                throw new Error("ASFSlotHandler.sendRejectFreeGameOffer: offerId not provided");
            }

            let fgOffer = offerId.split("-");
            if (fgOffer.length !== 2) {
                throw new Error("ASFSlotHandler.sendRejectFreeGameOffer: Invalid offer ID : " + offerId);
            }

            let requestXml =
                "<Request verbex=\"RejectFreeGames\">" +
                "<FreeGames>" +
                "<FreeGame offerId=\"" + fgOffer[0] + "\" " +
                "instanceId=\"" + fgOffer[1] + "\" />" +
                "</FreeGames>" +
                "</Request>";
            return requestXml;
        }

        /**
         * Get the XML for the current progressive jackpots
         * @param parcel The request parcel
         */
        protected sendProgressiveInfoRequest(parcel: PacketRequestParcel): string {

            const jackpotInfo = ASFClient.getContainer<ASFProgressiveCollection>(ASFCollection.PROGRESSIVE_JACKPOT);
            if (jackpotInfo === undefined) {
                throw new Error("ASFSlotHandler.sendProgressiveInfoRequest: No jackpot information provided in refresh");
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

        /**
         * Attempts to post a message providing the latest progressive jackpot information.
         */
        protected postProgressiveJackpotUpdate(): void {
            if (this._config.featureInfo.hasProgressive) {
                let state = Zen.DataManager.getValue<ASFProgressiveState>(Zen.Slots.ProgressiveData.STATE);
                if (state !== undefined) {
                    Zen.Message.post(Zen.Slots.ProgressiveMessage.UPDATE, state);
                }
            }
        }

        /**
         * Adds the XML attributes for the purchase option
         * NOTE: unsupported in ASF, but here so can be overridden in services that do support it
         * @param parcel The request parcel
         */
        protected addPurchaseOptionAttributes(parcel: PacketRequestParcel): string {
            throw new Error("Purchase options are NOT supported in ASF");
        }

        /**
         * Scan the defined game states to see which one matches
         */
        protected analyzeGameState(): void {
            const globalState = ASFClient.getContainer<ASFGlobalState>(ASFCollection.GLOBAL);
            const compareData = this.getGameStateCompareData(globalState);
            // console.log("Game State Compare Data - ", compareData)

            globalState.activeGameState = this.compareGameStates(compareData);
            // console.log("New gamestage compare data - ", compareData)

            if (globalState.activeGameState === undefined) {
                // If the new game stage is not identified, clear the game state and log an error
                GameStateManager.clear();

                zenDiagnostics.error("ASFSlotHandler.analyzeGameState : Unidentified game state", compareData);
            } else {
                // New game stage is set here after the game state is determined
                GameStateManager.setAll(globalState.activeGameState.gameSubstates);
            }
        }

        /**
         * Returns the current data that will be used by compareGameStates
         * @param globalState the current ASFGlobalState
         * @returns the compareData object
         */
        protected getGameStateCompareData(globalState: ASFGlobalState): any {
            const slotData = ASFClient.getContainer<ASFSlotResult>(ASFCollection.SLOT_RESULTS);
            const bonusGameData = ASFClient.getContainer<ASFBonusGameCollection>(ASFCollection.BONUS_GAMES);
            const activeBonusGame: Zen.Slots.IBonusGame = ((bonusGameData !== undefined) ? bonusGameData.activeGame : undefined);

            return {
                frameworkState: globalState.frameworkState,
                slotState: slotData?.slotState,
                bonusState: activeBonusGame?.state,
                reelSet: slotData?.reelSet,
                nextReelSet: slotData?.nextReelSet
            };
        }

        /**
         * Compare all known game states to a given criteria
         * @param compareData data that will be used to match to the gameStates provided by the config
         * @returns the first gameState to match all the criteria
         */
        protected compareGameStates(compareData: any): ASFGameStateDefinition {
            for (let state of this._config.gameStates) {
                if (state.isMatch(compareData)) {
                    return state;
                }
            }

            return undefined;
        }
    }
}