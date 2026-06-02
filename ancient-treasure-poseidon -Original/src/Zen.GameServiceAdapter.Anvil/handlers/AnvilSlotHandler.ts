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
        public processResponse( service: IGameService, parcel: PacketRequestParcel ): void {

            let responseData = parcel.responseData;

            // Raw packet response
            let packetResponse: ASFPacketResponse = new ASFPacketResponse();
            packetResponse.parse( this._config, responseData );
            ASFClient.addContainer( packetResponse );

            let isGetProgInfoPacket = ( packetResponse.verb === ASFVerb.GET_PROG_INFO );

            // Global state
            let previousGlobalState: AnvilGlobalState = ASFClient.getContainer<AnvilGlobalState>( ASFCollection.GLOBAL );
            let globalState: AnvilGlobalState = new AnvilGlobalState();
            globalState.parse( this._config, responseData );
            if ( isGetProgInfoPacket ) {
                globalState.activeGameState = previousGlobalState?.activeGameState;
            } else {
                globalState.activeGameState = undefined;
            }
            ASFClient.addContainer( globalState );

            // If the responseData has no Response contents, there is nothing more to process. Return.
            if ( !Utilities.exists( responseData.Response ) ) {
                return;
            }

            let previousBetInfo: AnvilBetSettings = ASFClient.getContainer<AnvilBetSettings>( ASFCollection.BET_SETTINGS );
            let betInfo: AnvilBetSettings;
            let slotResult: AnvilSlotResult;

            // Progressive jackpots
            let jackpotCollection: ASFProgressiveCollection;
            if (
                this._config.featureInfo.hasProgressive &&
                Utilities.exists( responseData.Response.Progressive )
            ) {
                let previousJackpotData: ASFProgressiveCollection;

                if ( !responseData.isRefreshPacket ) {
                    previousJackpotData = AnvilClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
                }

                jackpotCollection = new ASFProgressiveCollection();
                jackpotCollection.parse( this._config, isGetProgInfoPacket, responseData.Response.Progressive, previousJackpotData );
                AnvilClient.addContainer( jackpotCollection );

                if ( isGetProgInfoPacket ) {
                    this.postProgressiveJackpotUpdate();
                    return;
                }
            }

            if ( packetResponse.verb !== ASFVerb.REJECT_FREE_GAME ) {

                // Purchase options
                if (
                    this._config.featureInfo.hasPurchaseOptions &&
                    packetResponse.isRefreshPacket &&
                    Utilities.exists( responseData.Response.PurchaseOptions )
                ) {
                    let purchaseOptions = new AnvilPurchaseObjectCollection();
                    purchaseOptions.parse( this._config, responseData.Response.PurchaseOptions );

                    ASFClient.addContainer( purchaseOptions );
                }

                // Bet info
                if ( Utilities.exists( responseData.Response.Bet ) && packetResponse.isRefreshPacket ) {
                    betInfo = new AnvilBetSettings();
                    betInfo.parse( this._config, responseData.Response.Bet, previousBetInfo );

                    // Check if there is an active purchase offer
                    // TODO: parse the whole section for additional information about active option
                    let shouldPost: boolean = this._config.postPurchaseBetUpdates;
                    if ( shouldPost ) {
                        betInfo.bet.purchaseOptionIndex = Zen.NumberUtilities.parseInt( responseData.Response.Purchase?.attributes?.id, 10 );
                    }

                    DataManager.setValue( Zen.Slots.BetData.OFFER_ID, undefined );

                    ASFClient.setBetSettings( undefined, betInfo.bet );

                    ASFClient.addContainer( betInfo );
                }
            }

            if ( betInfo === undefined ) {
                betInfo = ASFClient.getContainer<AnvilBetSettings>( ASFCollection.BET_SETTINGS );
            }

            // Player info
            let playerInfo = ASFClient.getContainer<ASFPlayerData>( ASFCollection.PLAYER_DATA );

            if ( Utilities.exists( responseData.Response.Player ) ) {
                let oldPlayerInfo = playerInfo;

                playerInfo = new ASFPlayerData();
                playerInfo.parse( this._config, responseData.Response.Player, packetResponse.isRefreshPacket, oldPlayerInfo );

                // This was moved from "Player" to "Financial"
                if ( isNaN( playerInfo.totalWin ) ) {
                    if ( Utilities.exists( responseData.Response?.Financial?.attributes?.totalWin ) ) {
                        playerInfo.totalWin = parseInt( responseData.Response.Financial.attributes.totalWin, 10 );
                    } else {
                        playerInfo.totalWin = 0;
                    }
                }

                ASFClient.addContainer( playerInfo );

                if ( playerInfo.transNumber !== undefined ) {
                    Zen.DataManager.setValue( Zen.Slots.GameServiceData.TRANSACTION_ID, playerInfo.transNumber );
                }
            }

            let offerId: string;

            // Free Games
            if ( Utilities.exists( responseData.Response.FreeGames ) ) {
                let freeGames = new AnvilFreeGames();
                let oldFreeGames = ASFClient.getContainer<AnvilFreeGames>( ASFCollection.FREE_GAMES );
                freeGames.parse( this._config, responseData.Response.FreeGames, packetResponse.isRefreshPacket, oldFreeGames );

                ASFClient.addContainer( freeGames );

                if ( freeGames.currentGame !== undefined ) {
                    offerId = freeGames.currentGame.id;
                    if ( packetResponse.isRefreshPacket ) {
                        if ( freeGames.currentGame.bet === undefined ) {
                            let fgBet = ASFClient.getBetSettings( undefined );
                            ASFClient.setBetSettings( offerId, fgBet );
                        }
                        Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, offerId );
                    }
                }
            }

            let bet = ( ( offerId !== undefined ) ? ASFClient.getBetSettings( offerId ) : betInfo.bet.clone() );

            if ( packetResponse.verb !== ASFVerb.REJECT_FREE_GAME ) {

                // Slot info
                if ( Utilities.exists( responseData.Response.Slot ) ) {
                    slotResult = new AnvilSlotResult();
                    slotResult.parse( this._config, bet, responseData.Response );
                    ASFClient.addContainer( slotResult );
                }

                // Respin/ReelBet info
                if (
                    this._config.areRespinsEnabled &&
                    ( this._config.featureInfo.reelBetMode !== undefined ) &&
                    Utilities.exists( responseData.Response ) &&
                    ( offerId === undefined )
                ) {
                    let respinInfo = new AnvilRespinInformation();
                    respinInfo.parse( this._config, bet, responseData.Response );
                    ASFClient.addContainer( respinInfo );
                } else {
                    ASFClient.removeContainer( ASFCollection.RESPIN_INFO );
                }

                // Not supported by Anvil
                ASFClient.removeContainer( ASFCollection.TRIGGER_CONDITIONS );

                // Bonus games
                if ( this._config.featureInfo.hasBonusGame ) {
                    let bonusCollection = new AnvilBonusGameCollection();
                    const bonusGameStages = [];

                    for ( const stageData of ( responseData.Response.Slot?.Stage ?? [] ) ) {
                        if ( stageData.Bonus ) {
                            bonusGameStages.push( stageData );
                        }
                    }

                    if ( bonusGameStages.length > 0 ) {
                        bonusCollection.parse( this._config, bonusGameStages, responseData.isRefreshPacket, slotResult );
                        ASFClient.addContainer( bonusCollection );
                    } else {
                        ASFClient.removeContainer( ASFCollection.BONUS_GAMES );
                    }

                } else {
                    ASFClient.removeContainer( ASFCollection.BONUS_GAMES );
                }
            }

            // Token and In Game Progress
            let managerCollection = new AnvilTokenCollection();

            if ( Utilities.exists( responseData.Response.Tokens ) ) {
                managerCollection.parse( this._config, responseData.Response.Tokens, AnvilTokenType.DEFAULT );
            }
            if ( Utilities.exists( responseData.Response.InGameProgress ) ) {
                managerCollection.parse( this._config, responseData.Response.InGameProgress, AnvilTokenType.IN_GAME_PROGRESS );
            }

            if ( managerCollection.tokenCount > 0 ) {
                ASFClient.addContainer( managerCollection );
            } else {
                ASFClient.removeContainer( ASFCollection.TOKEN_MANAGER );
            }

            // Determine the game state
            this.analyzeGameState();

            // Validate the slot state once game state is determined
            if ( slotResult !== undefined ) {
                slotResult.validateReelSets( this._config );
            }

            // If about to do a base game spin, recalculate bet to a valid one
            // This has to happen AFTER all the calculations above
            if ( packetResponse.isRefreshPacket ) {
                if (
                    ( offerId === undefined ) &&
                    (
                        ( slotResult.slotState === ASFSlotState.NORMAL_SPINMODE ) ||
                        ( slotResult.slotState === ASFSlotState.FREESPIN_MODE_COMPLETE )
                    )
                ) {
                    const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
                    const sideBet: number = ( Utilities.exists( sideBetSettings ) ?
                        sideBetSettings.calculateActualSideBet( bet, sideBetSettings.currentConstant ) : 0 );

                    let checkBet = betInfo.findBetByValue( bet.betSize, sideBet, false );
                    if (
                        Utilities.exists( checkBet ) &&
                        (
                            ( checkBet.coinSize !== bet.coinSize ) ||
                            ( checkBet.numCoins !== bet.numCoins )
                        )
                    ) {
                        bet = checkBet.clone();
                        if ( betInfo ) {
                            betInfo.bet = checkBet.clone();
                        }
                        ASFClient.setBetSettings( undefined, bet );
                    }
                }
                Message.postPriority( Zen.Slots.FinancialMessage.BET_CHANGED, bet );
            }

            // Balance adjustment
            if ( playerInfo && slotResult ) {
                Zen.DataManager.setValue( Zen.Slots.FinancialData.BALANCE_PACKET, playerInfo.balance );

                if ( packetResponse.isRefreshPacket ) {
                    Zen.DataManager.setValue( Zen.Slots.FinancialData.BALANCE, playerInfo.balance );
                }
            }
        }

        /**
         * Get the XML for a bonus pick request
         * @param parcel The request parcel
         */
        protected sendRequestBonusPick( parcel: PacketRequestParcel ): string {
            let requestData: Zen.Slots.BonusPickRequest = ( parcel.requestData as Zen.Slots.BonusPickRequest );

            if ( !( requestData instanceof Zen.Slots.BonusPickRequest ) ) {
                throw new Error( "AnvilSlotHandler.sendRequestBonusPick : requestData not provided!" );
            }
            if ( !this._config.featureInfo.hasBonusGame ) {
                throw new Error( "AnvilSlotHandler.sendRequestBonusPick : Game does not support a bonus game!" );
            }

            // use the override if it is set, otherwise fallback to the default
            const nameAttribute = this._config.packetAttributeOverrides?.["bonusRequestName"] ?? "bonusName";

            let requestXml: string =
                `<Request verbex="Bonus" ` +
                ( ( requestData.bonusGame !== undefined ) ? ( `${nameAttribute}="${String( requestData.bonusGame )}" ` ) : "" ) +
                ( ( requestData.item !== undefined ) ? ( `itemPicked="${String( requestData.item )}" ` ) : "" ) +
                "/>";
            return requestXml;
        }

        /**
         * Get the XML for a free spin request
         * @param parcel The request parcel
         */
        protected sendRequestRespin( parcel: PacketRequestParcel ): string {
            let requestData = parcel.requestData;

            if ( requestData === undefined ) {
                throw new Error( "AnvilSlotHandler.sendRequestRespin : requestData not provided!" );
            }
            if ( this._config.featureInfo.reelBetMode === undefined ) {
                throw new Error( "AnvilSlotHandler.sendRequestRespin : Game does not support ReelBet respins!" );
            }

            let requestXml: string;
            switch ( this._config.featureInfo.reelBetMode ) {
                case ASFReelBetMode.LOCKING:
                    requestXml =
                        "<Request verbex=\"ReelLock\" " +
                        "reels=\"" + String( requestData ) + "\" " +
                        ( this._config.useCondensedWins ? "winsFormat=\"Condensed\" " : "" ) +
                        "/>";
                    break;
                default:
                    requestXml = super.sendRequestRespin( parcel );
                    break;
            }

            return requestXml;
        }

        /**
         * Get the XML for the current progressive jackpots
         * @param parcel The request parcel
         */
        protected sendProgressiveInfoRequest( parcel: PacketRequestParcel ): string {

            const jackpotInfo = ASFClient.getContainer<ASFProgressiveCollection>( ASFCollection.PROGRESSIVE_JACKPOT );
            if ( jackpotInfo === undefined ) {
                throw new Error( "AnvilSlotHandler.sendProgressiveInfoRequest: No jackpot information provided in refresh" );
            }

            let requestXml: string = "<Request verbex=\"GetProgInfo\"><Progressive>";

            for ( let jackpot of jackpotInfo.jackpots ) {
                requestXml += "<JackpotArray " +
                    "gamePayId=\"" + String( jackpot.uniqueId ) + "\" " +
                    "chipsizes=\"" + String( jackpot.chipSize ) + "\" />";
            }

            requestXml += "</Progressive></Request>";

            return requestXml;
        }

        /**
         * Adds the XML attributes for the purchase option
         * @param parcel The request parcel
         */
        protected addPurchaseOptionAttributes( parcel: PacketRequestParcel ): string {

            Zen.assert( parcel.requestData !== undefined, "AnvilSlotHandler: Purchase spin type requested, but no id is supplied" );

            return `id="${String( parcel.requestData )}" `;
        }

        /**
         * Returns the current data that will be used by compareGameStates
         * @param globalState the current AnvilGlobalState
         * @returns the compareData object
         */
        protected getGameStateCompareData( globalState: AnvilGlobalState ): any {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );

            // add the raw stages data to the compareData object for so it can have explicit criteria per stage
            return { ...super.getGameStateCompareData( globalState ), stages: slotData.stages };
        }

        /**
         * Scan the defined game states to see which one matches
         * @param compareData The data to compare to
         */
        protected compareGameStates( compareData: any ): ASFGameStateDefinition {
            const slotData = ASFClient.getContainer<AnvilSlotResult>( ASFCollection.SLOT_RESULTS );
            let currentStage = slotData.stages[slotData.currentStage];

            compareData.slotState = currentStage.slotState;
            compareData.currentStage = slotData.currentStage;
            compareData.nextStage = slotData.nextStage;
            if ( compareData.nextReelSet === undefined ) {
                compareData.nextReelSet = compareData.reelSet;
            }

            for ( const stageName of Object.keys( slotData.stages ) ) {
                const stage = slotData.stages[stageName];
                if ( ( stage.freeSpinsAwarded !== undefined ) && ( stage.freeSpinsAwarded > 0 ) ) {
                    compareData.freeSpinsAwarded = stage.freeSpinsAwarded;
                    compareData.freeSpinsRemaining = stage.freeSpinsRemaining;
                    break;
                }
            }

            return super.compareGameStates( compareData );
        }
    }
}