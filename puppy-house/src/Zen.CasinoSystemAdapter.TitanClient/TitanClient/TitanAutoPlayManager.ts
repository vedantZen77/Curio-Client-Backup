/// <reference path="TitanCommon.ts" />
/// <reference path="TitanDataModel.ts" />
/// <reference path="../common/autoPlay/AutoPlayConfiguration.ts" />
/// <reference path="../common/autoPlay/AutoPlaySettings.ts" />
/// <reference path="../common/autoPlay/AutoPlayCancel.ts" />
 
module Zen.CasinoSystemAdapter {
 
    /**
     * The V Client AutoPlay manager, instantiated by the parent VClient
     */
    export class TitanAutoPlayManager extends BaseNameable implements IDataContainer {
 
        private static readonly AUTOPLAY_SPINS_UNTIL_STOP: number = -1;
        private static readonly AUTOPLAY_SPINS_CUSTOM: number = -99;
 
        private _model: TitanDataModel;
        private _autoPlayAPI: any;
        private _autoPlayConfig: AutoPlayConfiguration;
        private _autoPlaySettings: AutoPlaySettings = new AutoPlaySettings();
        private _autoPlayOptions: AutoPlayOptions;
        private _autoPlaySpins: number;
        private _spinInProgress: boolean = false;
 
        /**
         * Do not cache this data provider
         */
        public readonly avoidProviderCaching = true;
 
        /**
         * Flag to define whether this service is listening to requests.
         */
        public isListening: boolean = true;
 
        public constructor( model: TitanDataModel ) {
            super( "TitanAutoPlayManager" );
 
            this._model = model;
 
            if ( AssetManager.isAssetLoaded( Zen.CoreAsset.RULE_SET ) ) {
                this.onRuleSetLoaded( undefined );
            } else {
                this.subscribe( Zen.RuleSetMessage.LOADED, this.onRuleSetLoaded.bind( this ) );
            }
 
            DataManager.registerContainer( this );
        }
 
        /**
         * Destroys the object
         */
        public destroy(): void {
            this._model = undefined;
            this._autoPlayAPI = undefined;
            this._autoPlayConfig = undefined;
            this._autoPlaySettings = undefined;
            this._autoPlayOptions = undefined;
 
            DataManager.unregisterContainer( this );
            super.destroy();
        }
 
        /**
         * Message handler
         * @param msg The message
         */
        public onMessage( msg: IMessage ): boolean {
 
            if ( !this.isListening ) {
                return false;
            }
 
            switch ( msg.code ) {
                case Zen.Slots.AutoPlayMessage.CONFIGURE:
                    return this.autoPlayConfigure( msg.parcel );
 
                case Zen.Slots.AutoPlayMessage.STOP:
                    this.autoPlayStop();
                    return true;
 
                case Zen.Slots.AutoPlayMessage.INTERRUPT:
                    if ( this._autoPlayOptions !== undefined ) {
                        Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.STOP );
                    }
                    return true;
 
                case Zen.Slots.ReelMessage.SPIN_START:
                    this.onSpinStart( msg.parcel );
                    return true;
                case Zen.Slots.ReelMessage.SPIN_STOP:
                    this.onSpinStop( msg.parcel );
                    return true;
 
                case Zen.ClientServiceMessage.MENU_OPENED:
                    if ( ( this._autoPlayOptions !== undefined ) && this._autoPlaySettings.stopOnMenuOpened ) {
                        Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.INTERRUPT );
                    }
                    return true;
            }
 
            return false;
        }
 
        /**
         * Gets a value in the V Client.
         * @param propertyName The key of the data value to set
         * @param param Optional parameter
         * @returns The data value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;
 
            if ( this._autoPlayConfig !== undefined ) {
                switch ( propertyName ) {
                    case Zen.Slots.AutoPlayData.IS_AVAILABLE:
                        value = this._autoPlayConfig.enabled;
                        break;
                    case Zen.Slots.AutoPlayData.IS_ACTIVE:
                        value = ( this._autoPlayConfig.enabled && ( this._autoPlaySpins !== undefined ) );
                        break;
                    case Zen.Slots.AutoPlayData.SPIN_AMOUNTS:
                        if ( this._autoPlayConfig.enabled ) {
                            value = this._autoPlayConfig.spinCountPresets;
                        }
                        break;
                    case Zen.Slots.AutoPlayData.SPINS_MADE:
                        if ( this._autoPlayConfig.enabled && ( this._autoPlayOptions !== undefined ) ) {
                            value = this._autoPlaySpins;
                        }
                        break;
                    case Zen.Slots.AutoPlayData.SPINS_TOTAL:
                        if ( this._autoPlayConfig.enabled && ( this._autoPlayOptions !== undefined ) ) {
                            if ( !this._autoPlayOptions || !this._autoPlayOptions.isUntilStop ) {
                                value = this._autoPlayOptions.spins;
                            }
                        }
                        break;
                    case Zen.Slots.AutoPlayData.HAS_CUSTOM:
                        value = ( this._autoPlayConfig.enabled && this._autoPlayConfig.hasCustom );
                        break;
                    case Zen.Slots.AutoPlayData.HAS_CUSTOM_ALWAYS:
                        value = ( this._autoPlayConfig.enabled && this._autoPlayConfig.alwaysDisplayCustomScreen );
                        break;
                    case Zen.Slots.AutoPlayData.HAS_UNTIL_STOP:
                        value = ( this._autoPlayConfig.enabled && this._autoPlayConfig.untilStop );
                        break;
 
                    case Zen.Slots.AutoPlayData.ALLOW_CUSTOM_IN_FREEGAMES:
                        value = this._autoPlayConfig.allowCustomInFreeGames;
                        break;
                }
            } else {
                switch ( propertyName ) {
                    case Zen.Slots.AutoPlayData.IS_AVAILABLE:
                    case Zen.Slots.AutoPlayData.IS_ACTIVE:
                    case Zen.Slots.AutoPlayData.HAS_CUSTOM:
                    case Zen.Slots.AutoPlayData.HAS_CUSTOM_ALWAYS:
                    case Zen.Slots.AutoPlayData.HAS_UNTIL_STOP:
                        value = false;
                        break;
 
                    case Zen.Slots.AutoPlayData.ALLOW_CUSTOM_IN_FREEGAMES:
                        value = true;
                        break;
 
                    case Zen.Slots.AutoPlayData.SPIN_AMOUNTS:
                    case Zen.Slots.AutoPlayData.SPINS_MADE:
                    case Zen.Slots.AutoPlayData.SPINS_TOTAL:
                        break;
                }
            }
 
            return ( value as T );
        }
 
        /**
         * Sets a value in the V Client. Used to notify V of financial updates
         * @param propertyName The key of the data value to set
         * @param value The data value
         * @param param Optional parameter
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {
            switch ( propertyName ) {
                case Zen.Slots.AutoPlayData.IS_AVAILABLE:
                case Zen.Slots.AutoPlayData.IS_ACTIVE:
                case Zen.Slots.AutoPlayData.SPIN_AMOUNTS:
                case Zen.Slots.AutoPlayData.SPINS_TOTAL:
                case Zen.Slots.AutoPlayData.HAS_CUSTOM:
                case Zen.Slots.AutoPlayData.HAS_CUSTOM_ALWAYS:
                case Zen.Slots.AutoPlayData.HAS_UNTIL_STOP:
                case Zen.Slots.AutoPlayData.ALLOW_CUSTOM_IN_FREEGAMES:
                    throw new Error( "Attempting to set read-only property: " + propertyName );
 
                case Zen.Slots.AutoPlayData.SPINS_MADE:
                    if ( ( this._autoPlayConfig !== undefined ) && this._autoPlayConfig.enabled && ( this._autoPlayOptions !== undefined ) ) {
                        this._autoPlaySpins = Number( value );
                        return true;
                    }
                    break;
            }
 
            return false;
        }
 
        /**
         * Handles Titan autoplay stop. These parameters cannot be changed as it's what V expects.
         * @param eventType The type of event.
         * @param data Associated data with this event.
         */
        private onAutoplayCancel( cancelReason?: string, message?: any ): void {
            if ( ( cancelReason !== undefined ) || ( message !== undefined ) ) {
                Zen.Message.post( Zen.Slots.AutoPlayMessage.LIMIT_CHECK_HIT, { cancelReason, message } );
            }
 
            Message.postPriority( Zen.Slots.AutoPlayMessage.INTERRUPT, cancelReason );
        }
 
        /**
         * Respond to RuleSet.json being loaded.
         * @param msg The AssetLoaded message, where the parcel is the asset
         */
        private onRuleSetLoaded( msg: Zen.IMessage ): boolean {
            let autoPlaySettings: any = DataManager.getValue( RuleSetData.VALUE, "autoPlay" );
            if ( autoPlaySettings !== undefined ) {
                if ( Utilities.exists( autoPlaySettings.stopOnMenuOpened ) ) {
                    this._autoPlaySettings.stopOnMenuOpened = Boolean( autoPlaySettings.stopOnMenuOpened );
                }
 
                this._autoPlayConfig = new AutoPlayConfiguration();
 
                this._autoPlayAPI = this._model.gameApi.autoplay;
 
                let configJson = this._autoPlayAPI.getAutoplayConfig();
                if ( configJson !== undefined ) {
                    this._autoPlayConfig.configureFromJSON( configJson );
                }
 
                if ( !this._model.gameApi.config.autoplayAllowed() ) {
                    this._autoPlayConfig.enabled = false;
                }
 
                if ( this._autoPlayConfig.enabled ) {
                    let msgs: string[] = [
                        Zen.Slots.AutoPlayMessage.CONFIGURE,
                        Zen.Slots.AutoPlayMessage.STOP,
                        Zen.Slots.AutoPlayMessage.INTERRUPT,
                        Zen.Slots.ReelMessage.SPIN_START,
                        Zen.Slots.ReelMessage.SPIN_STOP,
                        Zen.Slots.ReelMessage.WIN_PRESENTATION_END,
                    ];
 
                    if ( this._autoPlaySettings.stopOnMenuOpened ) {
                        msgs.push( Zen.ClientServiceMessage.MENU_OPENED );
                    }
 
                    if ( Utilities.exists( autoPlaySettings.allowCustomInFreeGames ) ) {
                        this._autoPlayConfig.allowCustomInFreeGames = Boolean( autoPlaySettings.allowCustomInFreeGames );
                    }
 
                    this.registerSubscriptions( msgs, this );
 
                    this._autoPlayAPI.registerAutoplayCancel( this.onAutoplayCancel.bind( this ) );
                } else {
                    Zen.Message.post( Zen.Slots.RuleSetMessages.AUTOPLAY_NOT_AVAILABLE );
                }
            } else {
                Zen.Message.post( Zen.Slots.RuleSetMessages.AUTOPLAY_NOT_AVAILABLE );
            }
 
            return true;
        }
 
        /**
         * Configure autoplay to start
         * @param spins The number of spins to start autoplay with
         */
        private autoPlayConfigure( spins: string ): boolean {
            this._autoPlayOptions = undefined;
 
            spins = String( spins ).toLowerCase(); // Safety check
 
            const offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            if ( this._autoPlayAPI && ( spins !== undefined ) ) {
                this._autoPlayOptions = new AutoPlayOptions();
 
                // Edge case: Force "custom" dialog in free games if it is allowed.
                if (
                    ( spins === AutoPlayOptions.UNTIL_STOP ) &&
                    ( offerId !== undefined ) &&
                    this._autoPlayConfig.hasCustom &&
                    this._autoPlayConfig.allowCustomInFreeGames
                ) {
                    spins = AutoPlayOptions.CUSTOM;
                }
 
                if ( spins === AutoPlayOptions.UNTIL_STOP ) {
                    this._autoPlayOptions.isUntilStop = true;
                    if ( this._autoPlayConfig.maxSpinsUntilStop !== undefined ) {
                        this._autoPlayOptions.spins = this._autoPlayConfig.maxSpinsUntilStop;
                    } else {
                        this._autoPlayOptions.spins = -1;
                    }
                } else {
                    this._autoPlayOptions.isUntilStop = false;
                    if ( spins === AutoPlayOptions.CUSTOM ) {
                        this._autoPlayOptions.spins = -1;
                    } else {
                        this._autoPlayOptions.spins = Number( spins );
                    }
                }
 
                const bet: Zen.Slots.IBetData = Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET );
 
                // Initialize betSize from current bet (will be adjusted if needed)
                this._autoPlayOptions.betSize = bet.betSize;
 
                // If in free games, lock the bet
                if ( offerId !== undefined ) {
                    // betSize already set above, no adjustment needed in free games
                }
 
                this._autoPlayOptions.selectedCoinSize = bet.coinSize;
                this._autoPlayOptions.selectedCoinsBet = bet.numCoins;
                this._autoPlayOptions.numPaylines = ( ( bet.paylineCost !== undefined ) ? bet.paylineCost : bet.paylines );
                this._autoPlayOptions.isJackpotAvailable = Zen.DataManager.getValue<boolean>( Zen.Slots.ProgressiveData.HAS_PROGRESSIVE );
 
                this._autoPlayOptions.purchaseOptionIndex = bet.purchaseOptionIndex;
                if ( !isNaN( bet.sideBet ) && ( bet.sideBet !== 0 ) ) {
                    this._autoPlayOptions.sideBet = ( bet.sideBet / bet.coinSize / bet.numCoins );
                } else if ( bet.purchaseOptionIndex !== undefined ) {
                    this._autoPlayOptions.sideBet = ( ( bet.betSize / bet.coinSize / bet.numCoins ) - bet.paylineCost );
                } else {
                    this._autoPlayOptions.sideBet = 0;
                }
 
                this._autoPlayOptions.betSizeOptions = [];
                this._autoPlayOptions.coinSizeOptions = [];
 
                if ( offerId !== undefined ) {
                    this._autoPlayOptions.betSizeOptions.push( this._autoPlayOptions.selectedCoinsBet );
                    this._autoPlayOptions.coinSizeOptions.push( this._autoPlayOptions.selectedCoinSize );
                } else if (this._model.gamingSystem === GamingSystem.VEYRON) {
                    const minCoins = Zen.DataManager.getValue<number>( Zen.Slots.BetData.MIN_COINS );
                    const maxCoins = Zen.DataManager.getValue<number>( Zen.Slots.BetData.MAX_COINS );
                    const coinSizes = Zen.DataManager.getValue<number[]>( Zen.Slots.BetData.VALID_COIN_SIZES );
 
                    for ( let coins = minCoins; coins <= maxCoins; coins++ ) {
                        this._autoPlayOptions.betSizeOptions.push( coins );
                    }
 
                    for ( let coinSize of coinSizes ) {
                        this._autoPlayOptions.coinSizeOptions.push( coinSize );
                    }
                } else {
                    const betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
 
                    this._autoPlayOptions.coinSizeOptions.push( bet.coinSize );
 
                    // Calculate minBet and maxBet from betValues
                    if ( betValues && betValues.length > 0 ) {
                        const minBet = betValues[0].betSize;
                        const maxBet = betValues[betValues.length - 1].betSize;
                        const filteredMaxBet = maxBet / 5; // Slider should only show bets up to maxBet/5
 
                        // Only add bet options that are <= maxBet/5
                        for ( let betEntry of betValues ) {
                            if ( betEntry.betSize <= filteredMaxBet ) {
                                const numCoins = betEntry.betSize / bet.coinSize / bet.paylineCost;
                                this._autoPlayOptions.betSizeOptions.push( numCoins );
                            }
                        }
 
                        // Ensure current betSize doesn't exceed filteredMaxBet
                        if ( this._autoPlayOptions.betSize > filteredMaxBet ) {
                            // Find the largest valid bet <= filteredMaxBet
                            let largestValidBet: Zen.Slots.IBetData = undefined;
                            for ( let i = betValues.length - 1; i >= 0; i-- ) {
                                if ( betValues[i].betSize <= filteredMaxBet ) {
                                    largestValidBet = betValues[i];
                                    break;
                                }
                            }
                            if ( largestValidBet ) {
                                this._autoPlayOptions.betSize = largestValidBet.betSize;
                                this._autoPlayOptions.selectedCoinsBet = largestValidBet.numCoins;
                            }
                        }
                    } else {
                        // Fallback: if betValues is empty, use current bet
                        const numCoins = bet.betSize / bet.coinSize / bet.paylineCost;
                        this._autoPlayOptions.betSizeOptions.push( numCoins );
                    }
                }
 
                this._model.preparingAutoPlay = true;
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.DISABLE_CONSOLE_CONTROLS );
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.DISABLE_SPIN_BUTTON );
 
                const promise: Promise<IAutoplaySession> = this._autoPlayAPI.initAutoplay( this._autoPlayOptions );
                Zen.Message.postPriority( Zen.Slots.CasinoAdapterMessage.HIDE_OVERLAYS );
                promise.then( this.onAutoPlayStartCallback.bind( this ) ).catch( this.onAutoPlayCancelCallback.bind( this ) );
 
                return true;
            }
 
            return false;
        }
 
        /**
         * Callback when autoplay begins.
         * @param context The context under which autoplay started
         */
        private onAutoPlayStartCallback( context: IAutoplaySession ) {
            if ( this._model.preparingAutoPlay ) {
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.ENABLE_SPIN_BUTTON );
                this._model.preparingAutoPlay = false;
            }
 
            this._autoPlaySpins = 0;
            this._spinInProgress = false;
 
            this._autoPlayOptions.selectedCoinSize = context.selectedCoinSize;
            this._autoPlayOptions.selectedCoinsBet = context.selectedCoinsBet;
            this._autoPlayOptions.spins = context.spins;
 
            let offerId = Zen.DataManager.getValue( Zen.Slots.BetData.OFFER_ID );
            if ( offerId === undefined ) {
                if ( context.selectedCoinSize !== undefined ) {
                    Zen.DataManager.setValue( Zen.Slots.BetData.COIN_SIZE, context.selectedCoinSize );
                }
 
                if ( context.selectedCoinsBet !== undefined ) {
                    Zen.DataManager.setValue( Zen.Slots.BetData.NUM_COINS, context.selectedCoinsBet );
                }
            }
 
            Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.START, context.spins );
            Zen.Message.postPriority( Zen.Slots.CasinoAdapterMessage.SHOW_OVERLAYS );
        }
 
        /**
         * Stops autoplay.
         */
        private autoPlayStop() {
            if ( ( this._autoPlayOptions !== undefined ) || ( this._autoPlaySpins !== undefined ) ) {
                // Re-enable console controls if they were disabled during autoplay preparation
                if ( this._model.preparingAutoPlay ) {
                    Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
                    Zen.Message.postPriority( Zen.Console.SpinButtonMessages.ENABLE_SPIN_BUTTON );
                    this._model.preparingAutoPlay = false;
                }
 
                this._autoPlayOptions = undefined;
                this._autoPlaySpins = undefined;
 
                if ( this._autoPlayAPI ) {
                    this._autoPlayAPI.finished();
                }
            }
        }
 
        /**
         * Callback when autoplay stops or if the autoplay custom dialog is cancelled
         */
        private onAutoPlayCancelCallback( reason: string ) {
            if ( this._model.preparingAutoPlay ) {
                Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.ENABLE_SPIN_BUTTON );
                this._model.preparingAutoPlay = false;
            }
 
            zenDiagnostics.info( "+ Autoplay CANCELLED : " + reason );
 
            this._autoPlayOptions = undefined;
            this._autoPlaySpins = undefined;
            Zen.Message.postPriority( Zen.Slots.CasinoAdapterMessage.SHOW_OVERLAYS );
        }
 
        private onSpinStart( info: Zen.Slots.SpinInformation ): void {
            if (
                ( this._autoPlayOptions !== undefined ) &&
                ( this._autoPlayOptions.spins !== TitanAutoPlayManager.AUTOPLAY_SPINS_UNTIL_STOP ) &&
                ( info.spinMethod !== Zen.Slots.SpinMethod.FREE_SPINS )
            ) {
                this._spinInProgress = true;
            }
        }
 
        private onSpinStop( info: Zen.Slots.SpinInformation ): void {
            if ( this._autoPlayOptions !== undefined ) {
                // Only count the spin if it was in progress and not a free spin
                if ( this._spinInProgress && ( info.spinMethod !== Zen.Slots.SpinMethod.FREE_SPINS ) ) {
                    this._autoPlaySpins++;
                    this._spinInProgress = false;
                }

                // Check if autoplay should stop
                if (
                    info.shouldStopAutoplay ||
                    (
                        ( this._autoPlayOptions.spins !== TitanAutoPlayManager.AUTOPLAY_SPINS_UNTIL_STOP ) &&
                        ( this._autoPlaySpins >= this._autoPlayOptions.spins )
                    )
                ) {
                    Message.postPriority( Zen.Slots.AutoPlayMessage.STOP );
                }
            }
        }
    }
}
 