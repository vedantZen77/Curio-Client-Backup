/// <reference path="providers/ASFCascadeProvider.ts" />
/// <reference path="providers/ASFSpinningReelProvider.ts" />
/// <reference path="providers/ASFBonusGameProvider.ts" />
/// <reference path="providers/ASFProgressiveProvider.ts" />
/// <reference path="../dataTypes/ASFSideBetSettings.ts" />

module Zen.GameServiceAdapter {

    /**
     * Translation class for ASF packet information
     */
    export class ASFTranslator implements IDataContainer {

        private static readonly ERROR_FREE_GAME_BET_CHANGE: string = "Cannot change the bet on an active free game offer";

        /**
         * The casted config
         */
        protected _config: ASFConfiguration;

        /**
         * The current offer id
         */
        protected _currentOfferId: string = undefined;

        /**
         * The name of the data provider
         */
        public readonly name: string;

        /**
         * The name of the integration
         */
        public readonly integrationType: string;

        /**
         * Create new instance of ASFTranslator
         */
        public constructor( name: string, integrationType: string, config: ASFConfiguration ) {

            this.name = name;
            this.integrationType = integrationType;
            this._config = config;

            let msgs: string[] = [
                Zen.Slots.FinancialMessage.BET_INCREASE,
                Zen.Slots.FinancialMessage.BET_DECREASE,
                Zen.Slots.FinancialMessage.SET_MAX_BET,
                Zen.Slots.FinancialMessage.VALIDATE_BET,
                Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA,
            ];
            for ( let msg of msgs ) {
                Zen.MessagePublisher.subscribe( msg, this.onMessage.bind( this ) );
            }

            Zen.MessagePublisher.subscribe( Zen.Slots.FreeGamesMessage.SET_CURRENT_GAME, this.onSetCurrentFreeGame.bind( this ) );
            Zen.MessagePublisher.subscribe( Zen.Slots.FreeGamesMessage.REMOVE_OFFER, this.onRemoveFreeGameOffer.bind( this ) );

            if ( this._config.service === "ASF" ) {
                if ( config.isCascadingReels ) {
                    Zen.DataManager.registerProvider( new ASFCascadeProvider( config ) );

                    if ( config.featureInfo.reelBetMode !== undefined ) {
                        throw new Error( "ASFTranslator : Respins are currently not supported in a cascade game" );
                    }
                } else {
                    Zen.DataManager.registerProvider( new ASFSpinningReelProvider( config ) );

                    if ( config.featureInfo.reelBetMode !== undefined ) {
                        Zen.DataManager.registerProvider( new ASFRespinProvider( config ) );
                    }
                }

                if ( Boolean( config.featureInfo.hasBonusGame ) ) {
                    Zen.DataManager.registerProvider( new ASFBonusGameProvider( config ) );
                }

                if ( Boolean( config.featureInfo.hasProgressive ) ) {
                    Zen.DataManager.registerProvider( new ASFProgressiveProvider( config ) );
                }
            }
        }

        /**
         * Unregisters and destroys the container
         */
        public destroy(): void {
            DataManager.unregisterContainer( this );
            this._config = undefined;
        }

        /**
         * Message handler for ASFTranslator
         * @param message The message to be handled
         */
        public onMessage( message: IMessage ): boolean {
            let currentBet = ASFClient.getBetSettings( this._currentOfferId );

            switch ( message.code ) {
                case Zen.Slots.FinancialMessage.BET_INCREASE:
                    if ( currentBet ) {
                        return this.increaseBet( currentBet );
                    }
                    break;
                case Zen.Slots.FinancialMessage.BET_DECREASE:
                    if ( currentBet ) {
                        return this.decreaseBet( currentBet );
                    }
                    break;
                case Zen.Slots.FinancialMessage.SET_MAX_BET:
                    if ( currentBet ) {
                        return this.setMaximumBet( currentBet );
                    }
                    break;
                case Zen.Slots.FinancialMessage.VALIDATE_BET:
                    if ( this._currentOfferId === undefined ) {
                        return this.validateBet( true );
                    }
                    break;

                case Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA:
                    return this.onAnalyticsRequest( message );
            }
            return false;
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            let betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
            let currentBet = ASFClient.getBetSettings( this._currentOfferId );

            switch ( propertyName ) {
                case Zen.Slots.SlotData.REELS:
                    value = this.getReelData( param );
                    break;

                case Zen.Slots.SlotData.TRIGGER_CONDITIONS:
                    value = this.getTriggerConditions();
                    break;

                //#region Bet settings
                case Zen.Slots.BetData.GAME_TYPE:
                    value = String( this._config.gameType );
                    break;
                case Zen.Slots.BetData.COIN_SIZE:
                    if ( currentBet ) {
                        value = currentBet.coinSize;
                    }
                    break;
                case Zen.Slots.BetData.COIN_SIZE_INDEX:
                    if ( currentBet ) {
                        value = this.getCoinSizeIndex( currentBet );
                    }
                    break;
                case Zen.Slots.BetData.WAYS_AMOUNT:
                    // In a "lines" game, don't return anything
                    if ( this._config.gameType === ASFGameType.WAYS ) {
                        value = this._config.numberOfWays;
                    }
                    break;

                case Zen.Slots.BetData.NUM_COINS:
                    if ( currentBet ) {
                        value = currentBet.numCoins;
                    }
                    break;
                case Zen.Slots.BetData.PAYLINES:
                    // In a "ways" game, don't return anything
                    if ( currentBet && ( this._config.gameType === ASFGameType.LINES ) ) {
                        value = currentBet.paylines;
                    }
                    break;
                case Zen.Slots.BetData.BET_SIZE:
                    if ( currentBet ) {
                        value = currentBet.betSize;
                    }
                    break;
                case Zen.Slots.BetData.ORIGINAL_BET:
                    const betInfo = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
                    value = betInfo.originalBet;
                    break;
                case Zen.Slots.BetData.CURRENT_BET:
                    value = ASFClient.getBetSettings( this._currentOfferId );
                    break;
                case Zen.Slots.BetData.CURRENT_SIDE_BET:
                    value = ( ( currentBet !== undefined ) ? currentBet.sideBet : 0 );
                    break;
                case Zen.Slots.BetData.OFFER_ID:
                    value = this._currentOfferId;
                    break;
                case Zen.Slots.BetData.IS_BET_VALID:
                    value = this.validateBet( false );
                    break;

                case Zen.Slots.BetData.MIN_COINS:
                    if ( betSettings ) {
                        value = betSettings.minCoins;
                    }
                    break;
                case Zen.Slots.BetData.MAX_COINS:
                    if ( betSettings ) {
                        value = betSettings.maxCoins;
                    }
                    break;
                case Zen.Slots.BetData.VALID_COIN_SIZES:
                    if ( betSettings ) {
                        value = betSettings.validCoinSizes;
                    }
                    break;
                case Zen.Slots.BetData.VALID_SIDE_BETS:
                    if ( currentBet && this._config.featureInfo.hasSideBet ) {
                        const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
                        if ( sideBetSettings ) {
                            value = sideBetSettings.getAvailableSideBets( currentBet );
                        }
                    }
                    break;
                case Zen.Slots.BetData.BET_VALUES:
                    if ( betSettings ) {
                        value = this.getBetValues( currentBet );
                    }
                    break;
                case Zen.Slots.BetData.BET_VALUES_UI:
                    if ( betSettings ) {
                        if ( betSettings.betValuesUI !== undefined ) {
                            value = this.getBetValues( currentBet );
                        } else {
                            value = betSettings.betValuesUI;
                        }
                    }
                    break;
                case Zen.Slots.BetData.MIN_BET:
                    if ( currentBet ) {
                        const betValues = this.getBetValues( currentBet );
                        value = (
                            ( this._currentOfferId === undefined ) &&
                            ( currentBet.betSize === betValues[0].betSize )
                        );
                    }
                    break;
                case Zen.Slots.BetData.MAX_BET:
                    if ( currentBet ) {
                        const betValues = this.getBetValues( currentBet );
                        value = (
                            ( this._currentOfferId === undefined ) &&
                            ( currentBet.betSize === betValues[betValues.length - 1].betSize )
                        );
                    }
                    break;

                case Zen.Slots.BetData.LAST_KNOWN_WAGER:
                    if ( betSettings ) {
                        value = betSettings.lastKnownWager;
                    }
                    break;
                //#endregion

                case Zen.Slots.FinancialData.LOYALTY:
                case Zen.Slots.FinancialData.AUTO_CASHED_IN_BALANCE:
                    value = this.getFinancialData<T>( propertyName );
                    break;

                case Zen.Slots.FreeGamesData.CURRENT_OFFER:
                case Zen.Slots.FreeGamesData.OFFER_LIST:
                    value = this.getFreeGamesData<T>( propertyName );
                    break;

                case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
                case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
                    value = this.getFreeSpinsData<T>( propertyName );
                    break;

                case Zen.Slots.SlotData.FREE_SPINS_ADDED:
                    value = this.getFreeSpinsAdded();
                    break;

                case Zen.Slots.GameServiceData.TOKEN:
                    value = this.getToken( param );
                    break;
                case Zen.Slots.GameServiceData.WAGER_TOKEN:
                    value = this.getWagerToken( param );
                    break;
                case Zen.Slots.GameServiceData.IN_REFRESH_STATE: {
                    const globalState = ASFClient.getContainer<ASFGlobalState>( ASFCollection.GLOBAL );
                    if ( globalState ) {
                        value = globalState.isRefresh;
                    } else {
                        value = true;
                    }
                    break;
                }

                case Zen.Slots.GameServiceData.FEATURE_INFO:
                    value = ObjectUtilities.getDeep( this._config.featureInfo, param );
                    break;

                case Zen.Slots.GameServiceData.HAS_PLAYED_BEFORE: {
                    const playerData = ASFClient.getContainer<ASFPlayerData>( ASFCollection.PLAYER_DATA );
                    value = ( playerData && playerData.hasPlayedBefore );
                    break;
                }

                // Data specific to ASF
                case ASFData.EXTENDED_SPIN_STYLES: {
                    const essData = ASFClient.getContainer<ASFExtendedSpinStyleCollection>( ASFCollection.EXTENDED_SPIN_STYLES );
                    if ( essData ) {
                        if ( param !== undefined ) {
                            value = essData.styleInfo[String( param )];
                        } else {
                            value = essData.styleInfo;
                        }
                    }
                    break;
                }
                case ASFData.MISCELLANEOUS: {
                    const miscellaneousData = ASFClient.getContainer<ASFMiscellaneousCollection>( ASFCollection.MISCELLANEOUS );
                    if ( miscellaneousData ) {
                        if ( param !== undefined ) {
                            value = miscellaneousData.data[String( param )];
                        } else {
                            value = miscellaneousData.data;
                        }
                    }
                    break;
                }
            }

            return ( value as T );
        }

        /**
         * Set a value in the consumer
         * @param propertyName The property name of the value to set
         * @param value The value to set
         * @returns TRUE if the value was actually set
         */
        public setValue<T extends any>( propertyName: string, value: T, param?: any ): boolean {
            let currentBet: ASFBet = ASFClient.getBetSettings( this._currentOfferId );
            if ( !currentBet ) {
                currentBet = new ASFBet();
            }

            switch ( propertyName ) {
                //#region Bet settings
                case Zen.Slots.BetData.BET_VALUES:
                case Zen.Slots.BetData.IS_BET_VALID:
                case Zen.Slots.BetData.MIN_COINS:
                case Zen.Slots.BetData.MAX_COINS:
                case Zen.Slots.BetData.VALID_COIN_SIZES:
                case Zen.Slots.BetData.VALID_SIDE_BETS:
                case Zen.Slots.GameServiceData.HAS_PLAYED_BEFORE:
                case Zen.Slots.GameServiceData.FEATURE_INFO:
                case Zen.Slots.GameServiceData.IN_REFRESH_STATE:
                case ASFData.EXTENDED_SPIN_STYLES:
                case ASFData.MISCELLANEOUS:
                case Zen.Slots.BetData.LAST_KNOWN_WAGER:
                    throw new Error( "ASFTranslator: Attempting to set read-only value : " + propertyName );

                case Zen.Slots.BetData.COIN_SIZE: {
                    if ( this._currentOfferId !== undefined ) {
                        throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
                    }
                    if ( currentBet.coinSize !== Number( value ) ) {
                        const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );

                        const oldBet = currentBet.clone();
                        currentBet.coinSize = Number( value );
                        currentBet.sideBet = this.recalculateSideBet( sideBetSettings, oldBet, currentBet );
                        this.updateBet( currentBet );
                        return true;
                    }
                    return false;
                }
                case Zen.Slots.BetData.COIN_SIZE_INDEX: {
                    if ( this._currentOfferId !== undefined ) {
                        throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
                    }
                    return this.setCoinSizeIndex( currentBet, Number( value ) );
                }
                case Zen.Slots.BetData.NUM_COINS: {
                    if ( this._currentOfferId !== undefined ) {
                        throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
                    }
                    if ( currentBet.numCoins !== Number( value ) ) {
                        const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );

                        const oldBet = currentBet.clone();
                        currentBet.numCoins = Number( value );
                        currentBet.sideBet = this.recalculateSideBet( sideBetSettings, oldBet, currentBet );
                        this.updateBet( currentBet );
                        return true;
                    }
                    return false;
                }
                case Zen.Slots.BetData.PAYLINES: {
                    if ( this._currentOfferId !== undefined ) {
                        throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
                    }

                    if ( this._config.gameType === ASFGameType.WAYS ) {
                        throw new Error( "ASFTranslator : Cannot set number of paylines in a WAYS game" );
                    }

                    if ( currentBet.paylines !== Number( value ) ) {
                        const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );

                        const oldBet = currentBet.clone();
                        currentBet.paylines = Number( value );
                        currentBet.sideBet = this.recalculateSideBet( sideBetSettings, oldBet, currentBet );
                        this.updateBet( currentBet );
                        return true;
                    }
                    return false;
                }
                case Zen.Slots.BetData.OFFER_ID: {
                    let newOfferId: string = ( ( value === undefined ) ? undefined : String( value ) );
                    if ( this._currentOfferId !== newOfferId ) {
                        let previousOfferID = this._currentOfferId;
                        this._currentOfferId = newOfferId;

                        let betChanged: boolean = false;
                        if ( ( previousOfferID !== undefined ) && ( this._currentOfferId === undefined ) ) {
                            let lastBet = ASFClient.getBetSettings( ASFFreeGames.LAST_REAL_WAGER_OFFER_ID );
                            betChanged = this.updateBet( lastBet );
                        } else {
                            betChanged = this.updateBet( undefined );
                        }

                        // Clear respin information; it's no longer valid
                        ASFClient.removeContainer( ASFCollection.RESPIN_INFO );

                        // If was in free games or going in to free games and the bet didn't change above
                        // (such as the case when the free game bet matches the non-free game bet),
                        // force the bet change message. This condition also ensures BET_CHANGED isn't sent
                        // more than once.
                        //
                        // The second part of this condition should always be true, but we can never be
                        // sure enough when it comes to free games.
                        if (
                            !betChanged &&
                            ( ( previousOfferID !== undefined ) || ( this._currentOfferId !== undefined ) )
                        ) {
                            const bet = ASFClient.getBetSettings( this._currentOfferId );
                            Message.postPriority( Zen.Slots.FinancialMessage.SIDE_BET_CHANGED, bet );
                            Message.postPriority( Zen.Slots.FinancialMessage.BET_CHANGED, bet );
                        }
                        return true;
                    }
                    return false;
                }
                case Zen.Slots.BetData.MIN_BET:
                    return this.setMinimumBet( currentBet );
                case Zen.Slots.BetData.MAX_BET:
                    return this.setMaximumBet( currentBet );
                case Zen.Slots.BetData.CURRENT_BET:
                    return this.doBetChange( currentBet, value as any );
                case Zen.Slots.BetData.CURRENT_SIDE_BET:
                    return this.doSideBetChange( currentBet, Number( value ) );

                case Zen.Slots.BetData.BET_SIZE: {
                    if ( this._currentOfferId !== undefined ) {
                        throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
                    }

                    let newBet = Number( value );
                    if ( !isNaN( newBet ) && ( currentBet.betSize !== newBet ) ) {
                        return this.setBetFromValue( currentBet, newBet );
                    }
                    break;
                }
                //#endregion

                case Zen.Slots.BetData.GAME_TYPE:
                case Zen.Slots.BetData.WAYS_AMOUNT:
                case Zen.Slots.BetData.ORIGINAL_BET:
                case Zen.Slots.FreeGamesData.CURRENT_OFFER:
                case Zen.Slots.FreeGamesData.OFFER_LIST:
                case Zen.Slots.FinancialData.LOYALTY:
                case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
                case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
                case Zen.Slots.SlotData.FREE_SPINS_ADDED:
                case Zen.Slots.SlotData.REELS:
                    throw new Error( "ASFTranslator: Attempting to set read-only value : " + propertyName );
            }

            return false;
        }

        /**
         * Get a token ID value.
         * In ASF this has a really vague meaning, so the entire token manager is returned
         * In other systems, such as Recode, this might actually be a scalar value
         */
        protected getToken( id: string ): any {
            if ( id === undefined ) {
                throw new Error( "ASFTranslator.getToken: id must be provided" );
            }

            const tokenCollection = ASFClient.getContainer<ASFTokenManagerCollection>( ASFCollection.TOKEN_MANAGER );
            if ( tokenCollection !== undefined ) {
                return tokenCollection.get( id );
            }
            return undefined;
        }

        /**
         * Get a wager token collection for a given bet size
         */
        protected getWagerToken( betSize: number ): any {
            if ( betSize === undefined ) {
                throw new Error( "ASFTranslator.getWagerToken: betSize must be provided" );
            }

            const tokenCollection = ASFClient.getContainer<ASFWagerTokenManagerCollection>( ASFCollection.WAGER_TOKEN_MANAGER );
            if ( tokenCollection !== undefined ) {
                const tokenManager: ASFWagerTokenManager = tokenCollection.get( betSize );
                if ( tokenManager !== undefined ) {
                    return tokenManager.idCollection;
                }
            }
            return undefined;
        }

        /**
         * Update the current bet
         * @param bet The bet to update to
         * @returns TRUE if the bet actually changed
         */
        protected updateBet( bet: ASFBet ): boolean {

            // In free games, force the bet to be from the offer's bet model
            if ( ( bet === undefined ) || ( this._currentOfferId !== undefined ) ) {
                bet = ASFClient.getBetSettings( this._currentOfferId );
            }

            if ( bet === undefined ) {
                throw new Error( "ASFTranslator.updateBet: Bet not available for offer : " + String( this._currentOfferId ) );
            }

            const currentBet = ASFClient.getBetSettings( this._currentOfferId );
            const actuallyChanged = !bet.equals( currentBet );

            if ( actuallyChanged ) {
                // If not in a free game offer, allow the bet change
                if ( this._currentOfferId === undefined ) {
                    let betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
                    if ( betSettings !== undefined ) {
                        betSettings.bet = bet.clone();
                    }

                    ASFClient.setBetSettings( this._currentOfferId, bet );
                    Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, bet.betSize );
                }

                let shouldPost: boolean = !Zen.Utilities.exists( bet.purchaseOptionIndex ) || this._config.postPurchaseBetUpdates;

                if ( shouldPost ) {
                    Message.postPriority( Zen.Slots.FinancialMessage.BET_CHANGED, bet );
                    Message.postPriority( Zen.Slots.BetMessages.BET_UPDATED );
                }

                if ( currentBet.sideBet !== bet.sideBet && shouldPost ) {
                    Message.postPriority( Zen.Slots.FinancialMessage.SIDE_BET_CHANGED, bet );
                }
            }

            return actuallyChanged;
        }

        /**
         * Gets the all the bet values available,
         * while also applying the sideBet and purchaseOptionIndex of the current bet (if applicable)
         * When AntiBet is ON, returns unfiltered bets (up to full preset maxBet)
         * When AntiBet is OFF, returns filtered bets (up to maxBet/5)
         */
        private getBetValues( currentBet: ASFBet ): ASFBet[] {
            let betList: ASFBet[] = [];

            const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
            const betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );

            // Use unfiltered bets when AntiBet is ON to allow full preset maxBet
            const isAntiBetOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;
            const sourceBetValues = ( isAntiBetOn && betSettings.betValuesUnfiltered && betSettings.betValuesUnfiltered.length > 0 ) 
                ? betSettings.betValuesUnfiltered 
                : betSettings.betValues;

            for ( let betValue of sourceBetValues ) {
                let betClone = betValue.clone();
                betClone.purchaseOptionIndex = currentBet.purchaseOptionIndex;
                betClone.sideBet = this.recalculateSideBet( sideBetSettings, currentBet, betClone );
                betList.push( betClone );
            }

            betList.sort( ( a, b ) => ( a.betSize - b.betSize ) );

            return betList;
        }

        private getReelData( id: string ): any {
            if ( id === undefined ) {
                let result: Dictionary<string[]> = {};
                for ( let reelSet of this._config.reelSets ) {
                    if ( reelSet.reels !== undefined ) {
                        for ( let reel of reelSet.reels ) {
                            result[reel.id] = reel.reelStrip;
                        }
                    }
                }
                return result;
            } else {
                for ( let reelSet of this._config.reelSets ) {
                    if ( reelSet.name === id ) {
                        return reelSet.getAllReels();
                    }

                    if ( reelSet.reels !== undefined ) {
                        for ( let reel of reelSet.reels ) {
                            if ( reel.id === id ) {
                                return reel.reelStrip;
                            }
                        }
                    }
                }
            }

            return undefined;
        }

        private setBetFromValue( currentBet: ASFBet, value: number ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
            const betValues = this.getBetValues( currentBet );
            for ( const bet of betValues ) {
                let newSideBet = this.recalculateSideBet( sideBetSettings, currentBet, bet );
                if ( bet.betSize + newSideBet === value ) {
                    let betClone = bet.clone();
                    betClone.sideBet = newSideBet;
                    this.doBetChange( currentBet, betClone );
                    return true;
                }
            }
            return false;
        }

        private doSideBetChange( currentBet: ASFBet, sideBet: number ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            if ( !this._config.featureInfo.hasSideBet ) {
                throw new Error( "ASFTranslator.doSideBetChange: Game does not support setting of side bets" );
            }

            const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
            if ( ( sideBet !== 0 ) && !sideBetSettings ) {
                throw new Error( "ASFTranslator.doSideBetChange: No available side bet settings" );
            }

            const oldConstant = this.calculateSideBetConstant( sideBetSettings, currentBet );

            let currentBetClone = currentBet.clone();
            currentBetClone.sideBet = sideBet;
            const newConstant = this.calculateSideBetConstant( sideBetSettings, currentBetClone );

            let betChanged: boolean = false;

            if ( oldConstant !== newConstant ) {
                if ( sideBetSettings ) {
                    sideBetSettings.currentConstant = newConstant;
                }

                currentBet.sideBet = this.calculateSideBet( sideBetSettings, currentBet, newConstant );
                betChanged = true;
            }

            if ( betChanged ) {
                this.updateBet( currentBet );
                return true;
            }
            return false;
        }

        private doBetChange( currentBet: ASFBet, newBet: Zen.Slots.IBetData ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
            const oldConstant = this.calculateSideBetConstant( sideBetSettings, currentBet );
            const newConstant = this.calculateSideBetConstant( sideBetSettings, newBet );

            let betChanged: boolean = false;

            if ( ( newBet.coinSize !== undefined ) && ( currentBet.coinSize !== newBet.coinSize ) ) {
                currentBet.coinSize = newBet.coinSize;
                betChanged = true;
            }
            if ( ( newBet.numCoins !== undefined ) && ( currentBet.numCoins !== newBet.numCoins ) ) {
                currentBet.numCoins = newBet.numCoins;
                betChanged = true;
            }

            if ( oldConstant !== newConstant ) {
                betChanged = true;
            }

            if ( betChanged ) {
                currentBet.sideBet = this.calculateSideBet( sideBetSettings, currentBet, oldConstant );
                this.updateBet( currentBet );
                return true;
            }
            return false;
        }

        private setBetIndex( currentBet: ASFBet, index: number ): boolean {

            const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
            const sideBetConstant = this.calculateSideBetConstant( sideBetSettings, currentBet );

            const betValues = this.getBetValues( currentBet );
            const newBet = betValues[index].clone();
            newBet.sideBet = this.calculateSideBet( sideBetSettings, newBet, sideBetConstant );

            return this.doBetChange( currentBet, newBet );
        }

        private increaseBet( currentBet: ASFBet ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            const betValues = this.getBetValues( currentBet );
            let currentNdx = betValues.map( ( betValue ) => betValue.betSize ).indexOf( currentBet.betSize - currentBet.sideBet );
            if ( currentNdx < 0 ) {
                zenDiagnostics.warn( "Attempting to increase bet size on bet value that is not in array" );
                currentNdx = 0;
            } else if ( currentNdx === betValues.length - 1 ) {
                return false;
            } else {
                currentNdx++;
            }

            return this.setBetIndex( currentBet, currentNdx );
        }

        private decreaseBet( currentBet: ASFBet ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            const betValues = this.getBetValues( currentBet );
            let currentNdx = betValues.map( ( betValue ) => betValue.betSize ).indexOf( currentBet.betSize - currentBet.sideBet );

            if ( currentNdx < 0 ) {
                zenDiagnostics.warn( "Attempting to increase bet size on bet value that is not in array" );
                currentNdx = 0;
            } else if ( currentNdx === 0 ) {
                return false;
            } else {
                currentNdx--;
            }

            return this.setBetIndex( currentBet, currentNdx );
        }

        private setMinimumBet( currentBet: ASFBet ): boolean {
            return this.setBetIndex( currentBet, 0 );
        }

        private setMaximumBet( currentBet: ASFBet ): boolean {
            const betValues = this.getBetValues( currentBet );
            return this.setBetIndex( currentBet, betValues.length - 1 );
        }

        private getCoinSizeIndex( currentBet: ASFBet ): number {
            let betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
            if ( !betSettings || !betSettings.validCoinSizes ) {
                return undefined;
            }

            return betSettings.validCoinSizes.indexOf( currentBet.coinSize );
        }

        private setCoinSizeIndex( currentBet: ASFBet, index: number ): boolean {
            if ( this._currentOfferId !== undefined ) {
                throw new Error( ASFTranslator.ERROR_FREE_GAME_BET_CHANGE );
            }

            let betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
            if ( !betSettings || !betSettings.validCoinSizes ) {
                return false;
            }

            if ( isNaN( index ) || ( index < 0 ) || ( index >= betSettings.validCoinSizes.length ) ) {
                return false;
            }

            if ( currentBet.coinSize !== betSettings.validCoinSizes[index] ) {
                const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );

                const oldBet = currentBet.clone();
                currentBet.coinSize = betSettings.validCoinSizes[index];
                currentBet.sideBet = this.recalculateSideBet( sideBetSettings, oldBet, currentBet );
                this.updateBet( currentBet );
            }
            return true;
        }

        private getTriggerConditions(): ASFTriggerCondition[] {
            let collection = ASFClient.getContainer<ASFTriggerConditionCollection>( ASFCollection.TRIGGER_CONDITIONS );
            if (
                ( collection !== undefined ) &&
                ( collection.conditions !== undefined ) &&
                ( collection.conditions.length > 0 )
            ) {
                return collection.conditions;
            }
            return undefined;
        }

        private getFinancialData<T>( propertyName: string ): T {
            let value: any;
            let playerData = ASFClient.getContainer<ASFPlayerData>( ASFCollection.PLAYER_DATA );

            if ( playerData ) {
                switch ( propertyName ) {
                    case Zen.Slots.FinancialData.AUTO_CASHED_IN_BALANCE:
                        value = ( ( playerData !== undefined ) ? playerData.autoCashedInBalance : 0 );
                        break;

                    case Zen.Slots.FinancialData.LOYALTY:
                        value = playerData.loyaltyBalance;
                        break;
                }
            }

            return ( value as T );
        }

        private getFreeGamesData<T>( propertyName: string ): T {
            let value: any;
            let freeGameData = ASFClient.getContainer<ASFFreeGames>( ASFCollection.FREE_GAMES );

            if ( freeGameData ) {
                switch ( propertyName ) {
                    case Zen.Slots.FreeGamesData.CURRENT_OFFER:
                        value = freeGameData.currentGame;
                        break;
                    case Zen.Slots.FreeGamesData.OFFER_LIST:
                        value = freeGameData.gameList;
                        break;
                }
            }

            return ( value as T );
        }

        private getFreeSpinsData<T>( propertyName: string ): T {
            let value: any;
            let slotData = ASFClient.getContainer<ASFSlotResult>( ASFCollection.SLOT_RESULTS );

            if ( ( slotData !== undefined ) && ( slotData.slotState !== ASFSlotState.NORMAL_SPINMODE ) ) {
                switch ( propertyName ) {
                    case Zen.Slots.SlotData.FREE_SPINS_AWARDED:
                        value = slotData.freeSpinsAwarded;
                        break;
                    case Zen.Slots.SlotData.FREE_SPINS_REMAINING:
                        value = slotData.freeSpinsRemaining;
                        break;
                }
            }

            return ( value as T );
        }

        private getFreeSpinsAdded(): number {
            let freeSpinsAdded = 0;
            const triggerConditions = this.getTriggerConditions();
            if ( Utilities.exists( triggerConditions ) ) {
                for ( let triggerCondition of triggerConditions ) {
                    if ( Utilities.exists( triggerCondition.effects ) ) {
                        for ( let effect of triggerCondition.effects ) {
                            if ( effect.type === "FreeSpinAdder" ) {
                                if ( Utilities.exists( effect.freeSpinNum ) ) {
                                    freeSpinsAdded += effect.freeSpinNum;
                                }
                            }
                        }
                    }
                }
            }
            return freeSpinsAdded;
        }

        private validateBet( correct: boolean ): boolean {
            const betSettings = ASFClient.getContainer<ASFBetSettings>( ASFCollection.BET_SETTINGS );
            let currentBet = ASFClient.getBetSettings( this._currentOfferId );
            const betValues = this.getBetValues( currentBet );

            let betChanged: boolean = false;
            let isValid: boolean = true;

            if ( currentBet === undefined ) {
                isValid = false;
            } else if ( this._currentOfferId === undefined ) {
                if ( betSettings !== undefined ) {
                    let foundBet: ASFBet;

                    const sideBetSettings = ASFClient.getContainer<ASFSideBetSettings>( ASFCollection.SIDE_BET_SETTINGS );
                    const sideBetConstant = this.calculateSideBetConstant( sideBetSettings, currentBet );

                    // Check if the bet amount exists but coin size/amount may differ
                    // If they differ, change the bet internally but do not alert the player of the change
                    if ( betValues ) {
                        let nearestBet: ASFBet;
                        for ( let compareBet of betValues ) {
                            let newSideBet = this.calculateSideBet( sideBetSettings, compareBet, sideBetConstant );
                            if ( compareBet.betSize + newSideBet === currentBet.betSize ) {
                                if (
                                    correct &&
                                    ( ( compareBet.coinSize !== currentBet.coinSize ) || ( compareBet.numCoins !== currentBet.numCoins ) )
                                ) {
                                    currentBet = compareBet.clone();
                                    currentBet.sideBet = newSideBet;

                                    betChanged = true;
                                }
                                foundBet = compareBet.clone();
                                foundBet.sideBet = newSideBet;
                                break;
                            }

                            if ( compareBet.betSize > currentBet.betSize ) {
                                break;
                            }

                            nearestBet = compareBet.clone();
                            nearestBet.sideBet = newSideBet;
                        }
                        if ( foundBet === undefined ) {
                            if ( correct ) {
                                if ( !nearestBet ) {
                                    nearestBet = betValues[0];
                                }

                                currentBet = nearestBet.clone();

                                foundBet = currentBet.clone();
                                betChanged = true;
                            }
                            isValid = false;
                        }
                    }

                    // Check valid coin sizes
                    if ( betSettings.validCoinSizes.indexOf( currentBet.coinSize ) < 0 ) {
                        if ( foundBet !== undefined ) {
                            if ( correct ) {
                                currentBet = foundBet.clone();
                                betChanged = true;
                            }
                        } else {
                            if ( correct ) {
                                let coinIndex: number = ( betSettings.validCoinSizes.length - 1 );
                                while ( ( coinIndex > 0 ) && ( currentBet.coinSize > betSettings.validCoinSizes[coinIndex] ) ) {
                                    coinIndex--;
                                }
                                currentBet.coinSize = betSettings.validCoinSizes[coinIndex];
                                betChanged = true;
                            }
                            isValid = false;
                        }
                    }

                    // Check number of coins
                    if ( currentBet.numCoins < betSettings.minCoins ) {
                        if ( foundBet !== undefined ) {
                            if ( correct ) {
                                currentBet = foundBet.clone();
                                betChanged = true;
                            }
                        } else {
                            if ( correct ) {
                                currentBet.numCoins = betSettings.minCoins;
                                betChanged = true;
                            }
                            isValid = false;
                        }
                    } else if ( currentBet.numCoins > betSettings.maxCoins ) {
                        if ( foundBet !== undefined ) {
                            if ( correct ) {
                                currentBet = foundBet.clone();
                                betChanged = true;
                            }
                        } else {
                            if ( correct ) {
                                currentBet.numCoins = betSettings.maxCoins;
                                betChanged = true;
                            }
                            isValid = false;
                        }
                    }

                    // Check side bet
                    if ( ( currentBet.sideBet !== 0 ) && sideBetSettings && sideBetSettings.constantList ) {
                        let constant = sideBetSettings.calculateConstant( currentBet, currentBet.sideBet );
                        if ( sideBetSettings.constantList.indexOf( constant ) < 0 ) {
                            if ( foundBet !== undefined ) {
                                if ( correct ) {
                                    currentBet = foundBet.clone();
                                    betChanged = true;
                                }
                            } else {
                                if ( correct ) {
                                    currentBet.sideBet = 0;
                                    betChanged = true;
                                }
                                isValid = false;
                            }
                        }
                    }
                }

                if ( betChanged ) {
                    this.updateBet( currentBet );
                }
            }

            return isValid;
        }

        /**
         * Handler to set the "current" free game
         *
         * *NOTE*: As far as bet settings go, this does NOT activate/deactivate it...
         * That must be separately through setting "Zen.Slots.BetData.OFFER_ID".
         * @param message The message received. Parcel is the Offer ID.
         */
        private onSetCurrentFreeGame( message: IMessage ): boolean {
            let freeGameData = ASFClient.getContainer<ASFFreeGames>( ASFCollection.FREE_GAMES );

            if ( freeGameData ) {
                let offerId: string = String( message.parcel );

                if ( !Utilities.exists( message.parcel ) || ( offerId === "" ) ) {
                    freeGameData.currentGame = undefined;
                } else if ( freeGameData.gameMap[offerId] !== undefined ) {
                    freeGameData.currentGame = freeGameData.gameMap[offerId];
                } else {
                    throw new Error( "ASFTranslator.onSetCurrentFreeGame: Offer ID not found : " + offerId );
                }
            }
            return true;
        }

        /**
         * Handler to remove a free game offer from the game list.
         * @param message The message received. Parcel is the Offer ID.
         */
        private onRemoveFreeGameOffer( message: IMessage ): boolean {
            let freeGameData = ASFClient.getContainer<ASFFreeGames>( ASFCollection.FREE_GAMES );

            if ( freeGameData ) {
                let offerId: string = String( message.parcel );

                if ( !Utilities.exists( message.parcel ) || ( offerId === "" ) ) {
                    throw new Error( "ASFTranslator.onRemoveFreeGameOffer: Offer ID is required" );
                }

                let game = freeGameData.gameMap[offerId];
                if ( game !== undefined ) {

                    for ( let i = 0; i < freeGameData.gameList.length; i++ ) {
                        if ( freeGameData.gameList[i].id === offerId ) {
                            freeGameData.gameList.splice( i, 1 );
                            break;
                        }
                    }

                    delete freeGameData.gameMap[offerId];
                    ASFClient.setBetSettings( offerId, undefined );
                } else {
                    throw new Error( "ASFTranslator.onRemoveFreeGameOffer: Offer ID not found in game map : " + offerId );
                }
            }

            return true;
        }

        private onAnalyticsRequest( msg: Zen.IMessage ): boolean {
            let data: Dictionary<any> = msg.parcel;

            if ( Utilities.exists( data ) ) {
                data.IntegrationType = this.integrationType;

                return true;
            }

            return false;
        }

        private calculateSideBet( sideBetSettings: ASFSideBetSettings, bet: Zen.Slots.IBetData, constant?: number ): number {
            if ( !Utilities.exists( sideBetSettings ) ) {
                return 0;
            }
            if ( constant === undefined ) {
                constant = sideBetSettings.currentConstant;
            }
            return sideBetSettings.calculateActualSideBet( bet, constant );
        }

        private calculateSideBetConstant( sideBetSettings: ASFSideBetSettings, bet: Zen.Slots.IBetData ): number {
            return ( Utilities.exists( sideBetSettings ) ? sideBetSettings.calculateConstant( bet, bet.sideBet ) : 0 );
        }

        private recalculateSideBet( sideBetSettings: ASFSideBetSettings, oldBet: Zen.Slots.IBetData, newBet: ASFBet ): number {
            return ( Utilities.exists( sideBetSettings ) ? sideBetSettings.recalculateSideBet( oldBet, newBet ) : 0 );
        }
    }
}