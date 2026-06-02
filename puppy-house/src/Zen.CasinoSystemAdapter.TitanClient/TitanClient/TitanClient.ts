/// <reference path="TitanCommon.ts" />
/// <reference path="../common/CasinoAdapterOptions.ts" />
/// <reference path="../interfaces/IAnalyticsEventData.ts" />
/// <reference path="TitanConfiguration.ts" />
/// <reference path="TitanDataModel.ts" />
/// <reference path="analytics/TitanAnalytics.ts" />
/// <reference path="TitanMenuItems.ts" />
/// <reference path="dataProviders/TitanPluginProvider.ts" />
/// <reference path="dataProviders/TitanRegulatoryProvider.ts" />
/// <reference path="dataProviders/TitanTestingProvider.ts" />
/// <reference path="dataProviders/config/TitanTestingConfig.ts" />
/// <reference path="../enums/PreloaderContainers.ts" />
/// <reference path="../enums/GamingSystem.ts" />
/// <reference path="translators/BasePacketTranslator.ts" />

declare var gPreloaderData: any;

module Zen.CasinoSystemAdapter {

    /**
     * Provides a list of valid game features. Not exported.
     */
    enum TitanGameFeature {
        /**
         * Is currently in Free Games
         */
        FREE_GAMES = "freeGames",
    }

    /**
     * Titan Casino System adapter
     */
    export class TitanClient extends BaseClientService implements IMessageHandler, IDataContainer {

        private static readonly TOP_BAR_CONFIG_SETTING_BALANCE: string = "topBarUpdate_Balance";

        private _model: TitanDataModel;
        private _autoPlayManager: any;
        private _isGameReady: boolean = false;
        private _gameplayStartBalance: number;
        private _areReelsMoving: boolean = false;
        private _currentSpinInformation: Zen.Slots.SpinInformation;
        private _didFirstInteraction: boolean = false;
        private _isMegaWinPending: boolean = false;
        private _lastProgressBarValue: number = 0;
        private _isFullscreenOverlayShown: boolean;
        private _spinStartTime: number;
        private _isOverlayActive: boolean = false;
        private _inFreeGamesFeature: boolean = false;
        private _gameplayRequest: Zen.Slots.GameplayRequest;
        private _activeFeatures: Dictionary<boolean> = {};
        private _lastPacketBalance: number;
        private _providerList: ITitanDataProvider[] = [];
        private _overlayCount: number = 0;
        private _preloaderRemoved: boolean = false;
        private _packetTranslator: BasePacketTranslator;

        /**
         * TitanClient Constructor
         * @param config The config set to use
         */
        public constructor( config: TitanConfiguration ) {
            super( "Titan" );

            this._model = new TitanDataModel( config );
            this._model.initializeDataModel();

            this.setLanguageCode( this._model.languageCode );
            this.updateAnalytics( undefined, undefined, undefined );

            this._autoPlayManager = new TitanAutoPlayManager( this._model );

            LocalStorageManager.registerHandler( new TitanLocalStorage( this ) );
            if ( this._model.clientOptions[CasinoAdapterOptions.DISABLE_TUTORIAL] ) {
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.TUTORIAL, false );
            }

            CurrencyManager.registerConverter( new TitanCurrencyConverter( this ) );
            DataManager.registerContainer( this );

            this._providerList.push( new TitanRegulatoryProvider( this._model ) );
            this._providerList.push( new TitanPluginProvider( this._model ) );
            for ( let provider of this._providerList ) {
                DataManager.registerProvider( provider );
            }

            switch ( this._model.gamingSystem ) {
                case GamingSystem.VEYRON:
                default:
                    this._packetTranslator = new VeyronPacketTranslator( this._model );
                    break;
                case GamingSystem.FORGE:
                    this._packetTranslator = new ForgePacketTranslator( this._model );
                    break;
            }

            this.register();
        }

        /**
         * Destroys the object
         */
        public destroy(): void {
            if ( this._model ) {
                this._model.destroy();
                this._model = undefined;
            }

            if ( this._autoPlayManager ) {
                this._autoPlayManager.destroy();
                this._autoPlayManager = undefined;
            }

            if ( this._packetTranslator ) {
                this._packetTranslator.destroy();
                this._packetTranslator = undefined;
            }

            if ( this._providerList !== undefined ) {
                for ( let provider of this._providerList ) {
                    DataManager.unregisterProvider( provider );
                }
                this._providerList = undefined;
            }

            DataManager.unregisterContainer( this );
            super.destroy();
        }

        /**
         * Sets the root game path based on how V is running. Necessary for proper loading of assets across all Blue Mesa environments.
         */
        public static setRootGamePath( gameApi: any ): void {
            try {
                AssetManager.setBasePath( gameApi.config.resolveGameUrl() );
            } catch ( e ) {
                zenDiagnostics.warn( "TitanClient.setRootGamePath exception", e );
            }
        }

        /**
         * Registers the required messages to listen too for this instance. Callbacks will go back to the subclasses implementation of.
         * @abstract
         */
        public register(): void {
            this._model.gameApi.fullscreen.registerOverlayShownCallback( this.onFullscreenOverlayShown.bind( this ) );
            this._model.gameApi.fullscreen.registerOverlayRemovedCallback( this.onFullscreenOverlayRemoved.bind( this ) );
            this._model.gameApi.balances.registerBalanceChangedHandler( this.onBalanceChanged.bind( this ) );
            this._model.gameApi.sound.registerForSoundEnabled( this.onSoundEnabled.bind( this ) );
            this._model.gameApi.sound.registerForSoundDisabled( this.onSoundDisabled.bind( this ) );

            this._model.gameApi.gameplay.registerRequestForPause( this.onRequestForPause.bind( this ) );
            this._model.gameApi.gameplay.registerRequestForResume( this.onRequestForResume.bind( this ) );

            if ( AssetManager.isAssetLoaded( Zen.CoreAsset.RULE_SET ) ) {
                this.onRuleSetLoaded( undefined );
            } else {
                this.subscribe( Zen.RuleSetMessage.LOADED, this.onRuleSetLoaded.bind( this ) );
            }

            // Register a callback for the service config being loaded for loading in data from it.
            if ( AssetManager.isAssetLoaded( Zen.CoreAsset.SERVICE_CONFIG ) ) {
                this.onServiceConfigLoaded( AssetManager.getAsset( Zen.CoreAsset.SERVICE_CONFIG ) );
            } else {
                this.subscribe(
                    `${ AssetManager.Messages.AssetLoaded }:${ Zen.CoreAsset.SERVICE_CONFIG }`, ( message ) => {
                        this.onServiceConfigLoaded( message.parcel );
                    }
                );
            }

            if ( AssetManager.isAssetLoaded( TitanTestingConfig.CONFIG_FILE ) ) {
                this.onTestingConfigLoaded( AssetManager.getAsset( TitanTestingConfig.CONFIG_FILE ) );
            } else {
                this.subscribe(
                    `${ AssetManager.Messages.AssetLoaded }:${ TitanTestingConfig.CONFIG_FILE }`, ( message ) => {
                        this.onTestingConfigLoaded( message.parcel );
                    }
                );
            }

            let msgs: string[] = [
                AssetManager.Messages.ProgressBarUpdated,

                Zen.Slots.CasinoAdapterMessage.SCROLL_ENABLE,
                Zen.Slots.CasinoAdapterMessage.SCROLL_DISABLE,

                Zen.ClientServiceMessage.PRELOAD_ASSETS,
                Zen.ClientServiceMessage.SEND_PACKET,
                Zen.ClientServiceMessage.GAME_READY,
                Zen.ClientServiceMessage.REFRESH_COMPLETE,
                Zen.ClientServiceMessage.FATAL_ERROR,
                Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR,
                Zen.ClientServiceMessage.SHOW_SERVER_DIALOG,
                Zen.ClientServiceMessage.INITIAL_LOAD_COMPLETE,
                Zen.ClientServiceMessage.LOAD_COMPLETE,
                Zen.ClientServiceMessage.FIRST_INTERACTION,
                Zen.ClientServiceMessage.FEATURE_BUY_TRIGGERED,

                Zen.Slots.ReelMessage.SPIN_START,
                Zen.Slots.ReelMessage.SPIN_STOP,
                Zen.Slots.ReelMessage.WIN_PRESENTATION_START,
                Zen.Slots.ReelMessage.WIN_PRESENTATION_END,

                Zen.Slots.FinancialMessage.BET_CHANGED,
                Zen.Slots.FinancialMessage.ADJUST_BALANCE,
                Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE,

                Zen.Slots.ClientMessage.PLAY_FOR_REAL,
                Zen.Slots.ClientMessage.RESPONSIBLE_GAMING,
                Zen.Slots.ClientMessage.EXIT_TO_LOBBY,

                CasinoAdapterMessage.SHOW_BONUS_BUBBLE,
                CasinoAdapterMessage.HIDE_BONUS_BUBBLE,

                Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA,

                // These are to trap the "first interaction" event
                Zen.SystemMessage.WINDOW_MOUSE_DOWN,
                Zen.SystemMessage.KEY_DOWN,

                Zen.Slots.FreeGamesMessage.UPDATE_GAME_STATUS,
            ];

            this.registerSubscriptions( msgs, this );

            this.subscribe( Zen.Slots.CasinoAdapterMessage.HIDE_OVERLAYS, this.onHideOverlays.bind( this ) );
            this.subscribe( Zen.Slots.CasinoAdapterMessage.SHOW_OVERLAYS, this.onShowOverlays.bind( this ) );

            this.subscribe( Zen.Slots.GameplayMessage.REQUEST_ACTION, this.onGameplayActionRequest.bind( this ) );
            this.subscribe( Zen.Slots.GameplayMessage.ACTION_COMPLETE, this.onGameplayActionComplete.bind( this ) );

            this.subscribe( Zen.Slots.GameplayMessage.FEATURE_STARTED, this.onGameplayFeatureStarted.bind( this ) );
            this.subscribe( Zen.Slots.GameplayMessage.FEATURE_COMPLETE, this.onGameplayFeatureComplete.bind( this ) );

            this.subscribe( Zen.Slots.ProgressiveMessage.MEGA_WIN_TRIGGERED, this.onMegaWinTriggered.bind( this ) );
            this.subscribe( Zen.Slots.ProgressiveMessage.SHOW_MEGA_WIN, this.onShowMegaWin.bind( this ) );

            if ( !this.getClientOption<boolean>( CasinoAdapterOptions.HAS_SOUND_CONTROLS ) ) {
                Zen.DataManager.setValue( Zen.Slots.ClientData.HAS_SOUND_CONTROLS, false );
                Zen.Message.postPriority( CasinoAdapterMessage.SOUND_CONTROLS_NOT_AVAILABLE );
            }

            for ( let provider of this._providerList ) {
                provider.register();
            }

            this.initializeViewport();

            Message.post( ServerMessage.SERVICE_READY );

            zenDiagnostics.info( "TitanClient is ready." );
            this.isReady = true;
        }

        /**
         * Handles any incoming Messages.
         * @param msg Incoming Message.
         * @abstract
         */
        public onMessage( msg: IMessage ): boolean {

            if ( !this.isListening ) {
                return false;
            }

            switch ( msg.code ) {
                case Zen.ClientServiceMessage.SEND_PACKET:
                    this._packetTranslator.sendRequest( msg.parcel as PacketRequestParcel );
                    return true;

                // These currently don't do anything, but leave the registrations here for now
                case Zen.Slots.CasinoAdapterMessage.SCROLL_ENABLE:
                    return false;
                case Zen.Slots.CasinoAdapterMessage.SCROLL_DISABLE:
                    return false;

                case Zen.ClientServiceMessage.PRELOAD_ASSETS:
                    this.scanPreloadedAssets();
                    return true;
                case Zen.ClientServiceMessage.GAME_READY:
                    this._model.gameApi.progress.updateProgressBar( 100.0 );
                    this.onGameReady();
                    return true;

                case Zen.Slots.FinancialMessage.BET_CHANGED: {
                    let betData = ( msg.parcel as Zen.Slots.IBetData );
                    if ( betData ) {
                        Message.postPriority( Zen.Slots.ClientMessage.UPDATE_BET_SIZE, betData.betSize );
                        return true;
                    }
                    break;
                }
                case Zen.Slots.FinancialMessage.ADJUST_BALANCE: {
                    let adjustAmount = Number( msg.parcel );
                    if ( adjustAmount < 0 ) {
                        if ( this._gameplayStartBalance === undefined ) {
                            this._gameplayStartBalance = (
                                Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET ) ??
                                Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE )
                            );
                        }
                        this._gameplayStartBalance += adjustAmount;
                        Zen.DataManager.setValue<number>( Zen.Slots.FinancialData.BALANCE, this._gameplayStartBalance );

                        this.setVisibleBalance( this._gameplayStartBalance );
                    }
                    break;
                }
                case Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE: {
                    const balance = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET );
                    if ( balance !== undefined ) {
                        this.setVisibleBalance( balance );
                    }
                    return true;
                }

                case Zen.Slots.ClientMessage.PLAY_FOR_REAL:
                    this.launchPlayForReal();
                    return true;
                case Zen.Slots.ClientMessage.RESPONSIBLE_GAMING:
                    if ( this.getClientOption<boolean>( CasinoAdapterOptions.HAS_RESPONSIBLE_GAMING ) ) {
                        this._model.gameApi.navigation.launchResponsibleGaming();
                        return true;
                    }
                    break;
                case Zen.Slots.ClientMessage.EXIT_TO_LOBBY:
                    if ( this.getClientOption<boolean>( CasinoAdapterOptions.HAS_LOBBY ) ) {
                        this._model.gameApi.navigation.launchLobby();
                        return true;
                    }
                    break;

                case Zen.ClientServiceMessage.REFRESH_COMPLETE: {
                    let currentBalance = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET );
                    Zen.DataManager.setValue<number>( Zen.Slots.FinancialData.BALANCE, currentBalance );
                    this.setVisibleBalance( currentBalance );

                    this.registerTopBarMessages();
                    return true;
                }

                case Zen.ClientServiceMessage.FATAL_ERROR:
                    this._model.gameApi.display.showError(
                        msg.parcel.userMessage,
                        msg.parcel.category,
                        msg.parcel.code,
                        msg.parcel.xManError
                    );
                    return true;
                case Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR:
                    this._model.gameApi.display.displayInsufficientFunds().finally( this.onInsufficientFundsOK.bind( this ) );
                    return true;
                case Zen.ClientServiceMessage.SHOW_SERVER_DIALOG:
                    this.showDialog( msg.parcel );
                    return true;

                case Zen.ClientServiceMessage.INITIAL_LOAD_COMPLETE:
                    this.removePreloader();
                    return true;

                case Zen.ClientServiceMessage.LOAD_COMPLETE:
                    ZenPreloader.Preloader.onLoadComplete();
                    return true;

                case Zen.ClientServiceMessage.FIRST_INTERACTION:
                    this.sendFirstInteractionEvent();
                    return true;

                case Zen.ClientServiceMessage.FEATURE_BUY_TRIGGERED:
                    this.sendStaticFeatureBuyAnalytics({});
                    return true;

                case AssetManager.Messages.ProgressBarUpdated: {
                    let percentLoaded = Number( msg.parcel );
                    if ( !this._isGameReady ) {
                        if ( ( this._lastProgressBarValue === undefined ) || ( percentLoaded > this._lastProgressBarValue ) ) {
                            this._lastProgressBarValue = Math.floor( percentLoaded );
                            this._model.gameApi.progress.updateProgressBar( this._lastProgressBarValue );
                        }
                        return true;
                    }
                    break;
                }

                case Zen.Slots.ReelMessage.SPIN_START:
                    /* DEBUG_START */
                    zenDiagnostics.info( "+ SPIN_START" );
                    /* DEBUG_END */
                    this.onSpinStart( msg.parcel );
                    return true;
                case Zen.Slots.ReelMessage.SPIN_STOP:
                    /* DEBUG_START */
                    zenDiagnostics.info( "+ SPIN_STOP" );
                    /* DEBUG_END */
                    this.onSpinStop( msg.parcel );
                    return true;

                case Zen.Slots.ReelMessage.WIN_PRESENTATION_START:
                    return this.onWinPresentationStart();
                case Zen.Slots.ReelMessage.WIN_PRESENTATION_END:
                    return this.onWinPresentationComplete( Number( msg.parcel ) );

                case CasinoAdapterMessage.SHOW_BONUS_BUBBLE:
                    if ( this.getClientOption<boolean>( CasinoAdapterOptions.HAS_BONUS_BUBBLE ) ) {
                        let coord = ( msg.parcel as Zen.UIMouseEvent );
                        if ( coord instanceof Zen.UIMouseEvent ) {
                            this._model.gameApi.display.showBubble( { x: coord.x, y: coord.y } );
                        } else {
                            this._model.gameApi.display.hideBubble();
                        }
                        return true;
                    }
                    break;
                case CasinoAdapterMessage.HIDE_BONUS_BUBBLE:
                    if ( this.getClientOption<boolean>( CasinoAdapterOptions.HAS_BONUS_BUBBLE ) ) {
                        this._model.gameApi.bonusBubble.hideBubble();
                        return true;
                    }
                    break;

                case Zen.Slots.ClientMessage.REQUEST_ANALYTICS_DATA:
                    return this.onAnalyticsRequest( msg );

                case Zen.SystemMessage.WINDOW_MOUSE_DOWN:
                case Zen.SystemMessage.KEY_DOWN:
                    Zen.Message.postPriority( Zen.ClientServiceMessage.FIRST_INTERACTION );
                    return true;

                case Zen.Slots.FreeGamesMessage.UPDATE_GAME_STATUS: {
                    let offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
                    if ( ( offerId !== undefined ) || ( msg.parcel === true ) ) {
                        if ( !this._inFreeGamesFeature ) {
                            this._model.gameApi.gameplay.featureStarting( TitanGameFeature.FREE_GAMES, offerId );
                            this._inFreeGamesFeature = true;
                        }
                    } else {
                        if ( this._inFreeGamesFeature ) {
                            this._model.gameApi.gameplay.featureFinished( TitanGameFeature.FREE_GAMES );
                            this._inFreeGamesFeature = false;
                        }
                    }
                    return true;
                }
            }

            return false;
        }

        /**
         * Gets a value in the V Client. Used to notify V of financial updates
         * @param propertyName The key of the data value to set
         * @param param Optional parameter
         * @returns The data value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.AutomationData.IS_GAME_READY:
                    value = this._isGameReady;
                    break;
                case Zen.Slots.AutomationData.IS_FULLY_LOADED:
                    value = Zen.AssetManager.allAssetsLoaded;
                    break;

                case Zen.Slots.ClientData.MENU_OPTIONS:
                    if ( this._model.systemMenu === undefined ) {
                        this.initializeSystemMenu();
                    }
                    value = this._model.systemMenu.slice();
                    break;

                case Zen.Slots.ClientData.HAS_SOUND_CONTROLS:
                    value = this.getClientOption<boolean>( CasinoAdapterOptions.HAS_SOUND_CONTROLS );
                    break;
                case Zen.Slots.ClientData.IS_PRACTICE_MODE:
                    value = ( this.getClientOption<string>( CasinoAdapterOptions.USER_TYPE ) !== UserLoginType.REAL );
                    break;
                case Zen.Slots.ClientData.GAME_ID:
                    value = this._model.uniqueGameId;
                    break;

                case Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE:
                    value = this.getClientOption<boolean>( RuleSetOptions.QUICK_SPIN_AVAILABLE );
                    break;
                case Zen.Slots.ClientData.QUICK_STOP_AVAILABLE:
                    value = this.getClientOption<boolean>( RuleSetOptions.QUICK_STOP_AVAILABLE );
                    break;
                case Zen.Slots.ClientData.MINIMUM_SPIN_TIME:
                    value = this.getClientOption<number>( RuleSetOptions.MINIMUM_SPIN_TIME );
                    break;

                case Zen.Slots.ClientData.HAS_RESPONSIBLE_GAMING:
                    value = this.getClientOption<boolean>( CasinoAdapterOptions.HAS_RESPONSIBLE_GAMING );
                    break;
                case Zen.Slots.ClientData.HAS_LOBBY:
                    value = this.getClientOption<boolean>( CasinoAdapterOptions.HAS_LOBBY );
                    break;
                case Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED:
                    value = this.getClientOption<boolean>( Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED );
                    break;

                case Zen.Slots.ClientData.USER_TYPE:
                    value = this.getClientOption( CasinoAdapterOptions.USER_TYPE );
                    break;
                case Zen.FullscreenData.OVERLAY_VISIBLE:
                    value = this._isFullscreenOverlayShown;
                    break;
                case Zen.FullscreenData.ACTIVE:
                    value = this._model.gameApi.fullscreen.isFullscreen();
                    break;

                case Zen.DeviceClientInfo.CLIENT_MODE:
                    value = this._model.clientMode;
                    break;

                case Zen.Slots.ClientData.SPIN_INFORMATION:
                    value = this._currentSpinInformation;
                    break;
                case Zen.Slots.ClientData.SPIN_METHOD:
                    if ( this._currentSpinInformation !== undefined ) {
                        value = this._currentSpinInformation.spinMethod;
                    }
                    break;

                case Zen.ViewportData.SAFE_AREA:
                    value = this.getSafeAreas();
                    break;
                case Zen.ViewportData.VIEWPORT_OFFSETS:
                    value = this.getViewportOffsets();
                    break;

                case Zen.Slots.ClientData.IS_UI_BLOCKED:
                    value = this._isOverlayActive;
                    break;

                case Zen.Slots.ClientData.ALTERNATIVE_MENU_POSITION:
                    value = this.getAlternativeMenuPosition();
                    break;

                case Zen.Slots.ProgressiveData.IS_MEGA_WIN_PENDING:
                    value = this._isMegaWinPending;
                    break;

                case Zen.Slots.CasinoAdapterData.CURRENCY_ISO_CODE:
                    value = this.getClientOption<string>( CasinoAdapterOptions.CURRENCY_ISO_CODE );
                    break;

                case Zen.Slots.CasinoAdapterData.PUBLISHER_ID:
                    value = this.getClientOption<boolean>( CasinoAdapterOptions.PUBLISHER_ID );
                    break;
                case Zen.Slots.CasinoAdapterData.MODULE_ID:
                    value = this.getClientOption<string>( CasinoAdapterOptions.MODULE_ID );
                    break;
                case Zen.Slots.CasinoAdapterData.CLIENT_ID:
                    value = this.getClientOption<string>( CasinoAdapterOptions.CLIENT_ID );
                    break;
                case Zen.Slots.CasinoAdapterData.PLAY_FOR_REAL_ENABLED:
                    value = this.getClientOption<boolean>( CasinoAdapterOptions.PLAY_FOR_REAL_ENABLED );
                    break;

                case Zen.Slots.CasinoAdapterData.API_REFERENCE:
                    value = this.gameApi;
                    break;
                case Zen.Slots.CasinoAdapterData.API_TYPE:
                    value = this.name;
                    break;

                case Zen.Slots.GameServiceData.TRANSACTION_ID:
                    value = this._model.transactionId;
                    break;

                case Zen.Slots.GameServiceData.GAMING_SYSTEM:
                    value = this._model.gamingSystem;
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a value in the V Client. Used to notify V of financial updates
         * @param propertyName The key of the data value to set
         * @param value The data value
         */
        public setValue<T>( propertyName: string, value: T ): boolean {

            switch ( propertyName ) {
                case Zen.Slots.AutomationData.IS_GAME_READY:
                case Zen.Slots.AutomationData.IS_FULLY_LOADED:
                case Zen.Slots.ClientData.IS_PRACTICE_MODE:
                case Zen.Slots.ClientData.GAME_ID:
                case Zen.Slots.ClientData.MENU_OPTIONS:
                case Zen.ViewportData.SAFE_AREA:
                case Zen.ViewportData.VIEWPORT_OFFSETS:
                case Zen.Slots.ClientData.USER_TYPE:
                case Zen.FullscreenData.OVERLAY_VISIBLE:
                case Zen.FullscreenData.ACTIVE:
                case Zen.Slots.ClientData.SPIN_METHOD:
                case Zen.Slots.ClientData.IS_UI_BLOCKED:
                case Zen.Slots.ProgressiveData.IS_MEGA_WIN_PENDING:
                case Zen.Slots.CasinoAdapterData.PUBLISHER_ID:
                case Zen.Slots.CasinoAdapterData.MODULE_ID:
                case Zen.Slots.CasinoAdapterData.CLIENT_ID:
                case Zen.Slots.CasinoAdapterData.PLAY_FOR_REAL_ENABLED:
                case Zen.Slots.CasinoAdapterData.CURRENCY_ISO_CODE:
                case Zen.Slots.CasinoAdapterData.API_REFERENCE:
                case Zen.Slots.CasinoAdapterData.API_TYPE:
                case Zen.Slots.GameServiceData.GAMING_SYSTEM:
                    throw new Error( "TitanClient.setValue: Attempting to set read-only property : " + propertyName );
                case Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE:
                    this._model.clientOptions[RuleSetOptions.QUICK_SPIN_AVAILABLE] = Boolean( value );
                    break;
                case Zen.Slots.ClientData.QUICK_STOP_AVAILABLE:
                    this._model.clientOptions[RuleSetOptions.QUICK_STOP_AVAILABLE] = Boolean( value );
                    break;
                case Zen.Slots.ClientData.MINIMUM_SPIN_TIME:
                    this._model.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] = Number( value );
                    if ( isNaN( this._model.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] ) ) {
                        this._model.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] = 0.0;
                    }
                    break;

                case Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL: {
                    let isEnabled = Boolean( value );
                    if ( isEnabled ) {
                        this._model.gameApi.sound.raiseSoundEnabled();
                    } else {
                        this._model.gameApi.sound.raiseSoundDisabled();
                    }
                    this.updateAnalytics( Boolean( value ), undefined, undefined );
                    return true;
                }
                case Zen.Slots.SystemSettingData.SOUND_ENABLE_BACKGROUND:
                    this.updateAnalytics( undefined, Boolean( value ), undefined );
                    return true;
                case Zen.Slots.SystemSettingData.SOUND_ENABLE_GAME:
                    this.updateAnalytics( undefined, undefined, Boolean( value ) );
                    return true;

                case Zen.Slots.FinancialData.BALANCE:
                    Message.postPriority( Zen.Slots.ClientMessage.UPDATE_BALANCE, Number( value ) );
                    return true;

                case Zen.Slots.BetData.BET_SIZE:
                    Message.postPriority( Zen.Slots.ClientMessage.UPDATE_BET_SIZE, value );
                    return true;

                case Zen.Slots.ClientData.HAS_SOUND_CONTROLS:
                    this._model.clientOptions[CasinoAdapterOptions.HAS_SOUND_CONTROLS] = Boolean( value );
                    break;

                // This should be used cautiously, but it's here so that game and other entities can force
                // the display mode in the same manner that the V ModuleID/ClientID do. - DF
                case Zen.DeviceClientInfo.CLIENT_MODE:
                    this._model.clientMode = String( value );
                    break;

                case Zen.Slots.ClientData.SPIN_INFORMATION:
                    this._currentSpinInformation = ( ( value as any ) as Zen.Slots.SpinInformation ); // Urgh...
                    break;

                case Zen.Slots.GameServiceData.TRANSACTION_ID:
                    this.setTransactionId( Number( value ) );
                    break;

                case Zen.Slots.FinancialData.BALANCE_PACKET:
                    if ( value !== undefined ) {
                        this._lastPacketBalance = Number( value );
                    }
                    break;
            }
            return false;
        }

        /**
         * Handler for when system menus are clicked
         * @param msg
         * @returns
         */
        public onMenuSelected( msg: Zen.IMessage ): boolean {
            if ( msg.code === Zen.Slots.ClientMessage.MENU_SELECTED ) {
                return this.callSystemMenuItem( msg.parcel );
            }

            if ( msg.code.indexOf( Zen.Slots.ClientMessage.MENU_SELECTED + ":" ) === 0 ) {
                let itemId = msg.code.substr( Zen.Slots.ClientMessage.MENU_SELECTED.length + 1 );
                return this.callSystemMenuItem( itemId );
            }

            return true;
        }

        /**
         * Get a configuration key from the client
         * @param key The key to retrieve
         */
        public getClientOption<T>( key: string ): T {
            return this._model.getClientOption( key );
        }

        /**
         * Accessor for the Titan API
         */
        public get gameApi(): any {
            return this._model.gameApi;
        }

        /**
         * Accessor for the V configuration from the data model
         */
        public get config(): TitanConfiguration {
            return this._model.config;
        }

        /**
         * Respond to RuleSet.json being loaded.
         * @param msg The AssetLoaded message, where the parcel is the asset
         */
        private onRuleSetLoaded( msg: Zen.IMessage ): boolean {

            // Do nothing... for now...

            return true;
        }

        private initializeSystemMenu(): void {
            this._model.generateSystemMenu();
            for ( let menuOption of this._model.systemMenu ) {
                this.subscribe( Zen.Slots.ClientMessage.MENU_SELECTED + ":" + menuOption.id.toLowerCase(), this.onMenuSelected.bind( this ) );
            }
        }

        private onTestingConfigLoaded( asset: Zen.Asset ): void {
            const provider = new TitanTestingProvider( this._model, asset.assetData );
            Zen.DataManager.registerProvider( provider );
            provider.register();
        }

        /**
         * Handles loading in data from the service config once it's loaded.
         * @param asset The asset data of the loaded service config.
         */
        private onServiceConfigLoaded( asset: Zen.Asset ): void {
            this._packetTranslator.onServiceConfigLoaded( asset );
        }

        private updateAnalytics( enableAll?: boolean, enableBackground?: boolean, enableGame?: boolean ): void {
            if ( enableAll === undefined ) {
                enableAll = DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL );
            }

            if ( enableBackground === undefined ) {
                enableBackground = DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_BACKGROUND );
            }
            this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_BACKGROUND_SOUNDS, enableBackground );

            if ( enableGame === undefined ) {
                enableGame = DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_GAME );
            }
            this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_GAME_SOUNDS, enableGame );

            let orientation =
                ( Zen.DeviceCapabilities.getDeviceInformation().orientation === Orientation.PORTRAIT ) ?
                    TitanAnalytics.ORIENTATION_PORTRAIT : TitanAnalytics.ORIENTATION_LANDSCAPE;
            this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_ORIENTATION, orientation );

            this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_CURRENCY_MODE, TitanAnalytics.CURRENCY_MODE_CREDITS );

            // This is as per Titan API documentation... replaces "playerPreferences.setCoinsMode"
            this._model.gameApi.storage.setItem( "coinsModeEnabled", String( false ) );
        }

        private onSpinStart( info: Zen.Slots.SpinInformation ): void {
            let offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );

            this._currentSpinInformation = info;

            try {
                this.updateAnalytics( undefined, undefined, undefined );
                this._spinStartTime = Date.now();
            } catch ( e ) {
                zenDiagnostics.error( e );
            }

            this._areReelsMoving = true;
        }

        private onSpinStop( info: Zen.Slots.SpinInformation ): void {
            try {
                // This is as per Titan API documentation... replaces "playerPreferences.setQuickSpin"
                this._model.gameApi.storage.setItem( "quickSpinEnabled", String( info.isQuickSpin ) );

                if ( this._spinStartTime !== undefined ) {
                    let localContext: any = {};

                    localContext[TitanAnalytics.KEY_METHOD] = ( info.spinMethod || TitanSpinMethod.METHOD_TAP );

                    if ( info.isStopPressed ) {
                        localContext[TitanAnalytics.KEY_SPIN_SPEED] = TitanSpinSpeed.SPIN_SPEED_SPINSTOP;
                    } else {
                        const spinSpeed: Zen.Slots.SpinSpeed = (
                            info.spinSpeed !== undefined ?
                                info.spinSpeed :
                                ( info.isQuickSpin ? Zen.Slots.SpinSpeed.QUICK : Zen.Slots.SpinSpeed.NORMAL )
                        );

                        switch ( spinSpeed ) {
                            case Zen.Slots.SpinSpeed.TURBO:
                                localContext[TitanAnalytics.KEY_SPIN_SPEED] = TitanSpinSpeed.SPIN_SPEED_TURBO;
                                break;
                            case Zen.Slots.SpinSpeed.QUICK:
                                localContext[TitanAnalytics.KEY_SPIN_SPEED] = TitanSpinSpeed.SPIN_SPEED_QUICKSPIN;
                                break;
                            default:
                                localContext[TitanAnalytics.KEY_SPIN_SPEED] = TitanSpinSpeed.SPIN_SPEED_NORMAL;
                                break;
                        }
                    }

                    const analyticsEventData: IAnalyticsEventData = {
                        id: 0,
                        local: localContext,
                        name: ""
                    };

                    const duration: number = ( Date.now() - this._spinStartTime );

                    if ( this._model.transactionId !== undefined ) {
                        this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_TRANSACTION_ID, this._model.transactionId );
                    }

                    // This is safeguarded just in case the game doesn't have the latest Zen.Slots library
                    try {
                        let customData: Dictionary<any> = {};
                        Zen.Message.postPriority( Zen.Slots.ClientMessage.REQUEST_CLIENT_ANALYTICS_DATA, customData );
                        for ( let key of Object.keys( customData ) ) {
                            localContext[key] = customData[key];
                        }
                    }
                    catch ( e ) {
                        zenDiagnostics.warn( e );
                    }

                    this._model.gameApi.analytics.timing( analyticsEventData, duration );

                    this._spinStartTime = undefined;
                }
            } catch ( e ) {
                zenDiagnostics.error( e );
            }

            this._areReelsMoving = false;
        }

        public getModel(): any {
            return this._model;
        }

        public getSpinStartTime(): any {
            return this._spinStartTime;
        }

        private onWinPresentationStart(): boolean {
            // Do nothing... for now...
            return true;
        }

        private onWinPresentationComplete( winAmount: number ): boolean {
            // Do nothing... for now...
            return true;
        }

        private scanPreloadedAssets(): void {
            // This is an old VClient artifact... it's handled now by the Game Owned Preloader
        }

        private setTransactionId( id: number ): void {
            if ( !isNaN( id ) && ( id > 0 ) ) {
                this._model.transactionId = id;

                this._model.gameApi.analytics.setContextData( TitanAnalytics.KEY_TRANSACTION_ID, this._model.transactionId );
            } else {
                this._model.transactionId = undefined;
            }
        }

        /**
         * Update the balance. Should only happen when a packet request is not in progress and when the reels are not in motion
         *
         * NOTE: Depending on which system sends the balance update - either V, Viper, et al. - this could either be
         * a number or a string.
         * @param balance The balance, as provided by an external source
         */
        private onBalanceChanged( balance: number ) {
            if ( !this._model.gameIsBusy ) {
                let currentBalance = Number( balance );

                Zen.DataManager.setValue<number>( Zen.Slots.FinancialData.BALANCE, currentBalance );
                Zen.DataManager.setValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET, currentBalance );
                this.setVisibleBalance( currentBalance );
            }
        }

        /**
         * Shows a V dialog.
         * @param dialogId Name of the dialog to show.
         */
        private showDialog( dialogId: string ): void {
            this._model.gameApi.display.showMessage( dialogId );
        }

        /**
         * Respond to the "game ready" message. This calls the V callback to remove the splash screen after
         * a minor, unavoidable delay
         */
        private onGameReady(): void {
            if ( this._isGameReady ) {
                zenDiagnostics.error( "TitanClient.onGameReady : 'GAME_READY' has been already sent" );
            } else {
                this._isGameReady = true;

                this._lastProgressBarValue = 99.0;
                this._model.gameApi.progress.updateProgressBar( this._lastProgressBarValue );

                let betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
                if ( betSize !== undefined ) {
                    Message.post( Zen.Slots.ClientMessage.UPDATE_BET_SIZE, betSize );
                }

                // If anything is disabled by rule settings, turn it off in the console
                if ( !this.getClientOption<boolean>( RuleSetOptions.QUICK_SPIN_AVAILABLE ) ) {
                    Message.postPriority( Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED );
                }
                if ( this.getClientOption<boolean>( CasinoAdapterOptions.DISABLE_TUTORIAL ) ) {
                    Message.postPriority( Zen.Slots.SettingsMessage.SHOW_TUTORIAL_DISABLED );
                }

                Zen.Message.postPriority( Zen.ViewportMessage.RECALCULATE );

                Zen.Message.post( Zen.ClientServiceMessage.INITIAL_LOAD_COMPLETE );
            }
        }

        /**
         * Calls a system menu item's callback
         * @param id The id of the system menu item
         * @returns TRUE if the item exists in the list of system menu items
         */
        private callSystemMenuItem( id: string ): boolean {
            if ( id ) {
                id = id.toLowerCase();
                for ( let item of MENU_ITEMS_AVAILABLE ) {
                    if ( item.id.toLowerCase() === id ) {
                        if ( this._model.gameApi.navigation[item.apiClick] ) {
                            this._model.gameApi.navigation[item.apiClick]();
                        }
                        return true;
                    }
                }
            }

            return false;
        }

        private launchPlayForReal(): void {
            this._model.gameApi.navigation.launchRealPlay();
        }

        /**
         * Register for all top bar events, reading the messages from the game config
         */
        private registerTopBarMessages(): void {
            let messageList: string[];

            this.subscribe( Zen.Slots.ClientMessage.UPDATE_BALANCE, this.onBalanceUpdateTopBarMessage.bind( this ) );
            this.subscribe( Zen.Slots.ClientMessage.UPDATE_BET_SIZE, this.onBetSizeUpdateTopBarMessage.bind( this ) );

            messageList = Engine.game.gameConfig.configSettings[TitanClient.TOP_BAR_CONFIG_SETTING_BALANCE];
            if ( messageList ) {
                for ( let code of messageList ) {
                    this.subscribe( code, this.onBalanceUpdateTopBarMessage.bind( this ) );
                }
            }

            // Bet size
            let betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            if ( betSize !== undefined ) {
                Message.post( Zen.Slots.ClientMessage.UPDATE_BET_SIZE, betSize );
            }

            // Sound states
            const isSoundEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL );
            const isBackgroundSoundEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_BACKGROUND );
            const isGameSoundEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SOUND_ENABLE_GAME );

            if ( isSoundEnabled ) {
                this._model.gameApi.sound.raiseSoundEnabled();
            } else {
                this._model.gameApi.sound.raiseSoundDisabled();
            }
            this.updateAnalytics( isSoundEnabled, isBackgroundSoundEnabled, isGameSoundEnabled );
        }

        /**
         * Message handler for balance updates
         * @param msg The message
         */
        private onBalanceUpdateTopBarMessage( msg: IMessage ): boolean {
            let value = this.normalizeValue( msg.parcel );
            if ( ( value !== undefined ) && !this._areReelsMoving ) {
                this.setVisibleBalance( value, true );
            }
            return true;
        }

        /**
         * Message handler for bet size updates
         * @param msg The message
         */
        private onBetSizeUpdateTopBarMessage( msg: IMessage ): boolean {
            let parcel: any = msg.parcel;

            if ( !Utilities.exists( parcel ) ) {
                parcel = Zen.DataManager.getValue( Zen.Slots.BetData.BET_SIZE );
            } else if ( parcel.betSize ) {
                parcel = parcel.betSize;
            }

            this._model.gameApi.balances.betSizeChanged( parcel );
            return true;
        }

        /**
         * Normalizes a value based on whatever is passed in. This exists due to V's inconsistency
         * with data types and data containers
         * @param parcel The value to normalize
         */
        private normalizeValue( parcel: any ): number {
            let value: number;

            if ( !Utilities.exists( parcel ) ) {
                value = 0;
            } else if ( ( typeof parcel === "number" ) || ( typeof parcel === "string" ) ) {
                value = Number( parcel );
            } else if ( parcel.text !== undefined ) {
                if ( parcel.text === "" ) {
                    value = 0;
                } else {
                    value = Number( parcel.text );
                }
            } else {
                throw new Error( "TitanClient.normalizeValue : Unknown data type: " + String( parcel ) );
            }

            return value;
        }

        private onAnalyticsRequest( msg: Zen.IMessage ): boolean {
            let data: Dictionary<any> = msg.parcel;

            if ( Utilities.exists( data ) ) {
                data.Language = Zen.LocalizationManager.languageCode;
                data.Currency = this.getClientOption<string>( CasinoAdapterOptions.CURRENCY_ISO_CODE );

                data.MODULE_ID = this.getClientOption<string>( CasinoAdapterOptions.MODULE_ID );
                data.CLIENT_ID = this.getClientOption<string>( CasinoAdapterOptions.CLIENT_ID );
                data.CASINO_ID = this.getClientOption<string>( CasinoAdapterOptions.CASINO_ID );
                data.CLIENT_TYPE_ID = this.getClientOption<string>( CasinoAdapterOptions.CLIENT_TYPE_ID );
                data.CLIENT_TYPE = "Titan";
                data.CLIENT_VERSION = this.getClientOption<string>( CasinoAdapterOptions.CLIENT_VERSION );

                // Before this is included, it needs to be somehow obfuscated
                if ( this.getClientOption<string>( CasinoAdapterOptions.USER_HASH ) !== undefined ) {
                    let userID: string = this.getClientOption<string>( CasinoAdapterOptions.USER_HASH );

                    if ( this.getClientOption<string>( CasinoAdapterOptions.CASINO_ID ) !== undefined ) {
                        userID += ":" + this.getClientOption<string>( CasinoAdapterOptions.CASINO_ID );
                    }

                    data.USER_HASH = userID;
                }

                return true;
            }

            return false;
        }

        /**
         * Sets the language code in the localization manager, but first attempts to validate
         * the language code using whatever it has available. If it is determined that the
         * language code is not supported, switches to English.
         * @param code The language code
         */
        private setLanguageCode( code: string ): void {

            
            
            var isSweepstakes=this._model.config.gameApi.config.isSweepstakes();

            if ( code !== "en" ) {
                if ( typeof gPreloaderData !== "undefined" ) {
                    const languageList = gPreloaderData?.languages;
                    if ( ( languageList?.length > 0 ) && ( languageList.indexOf( code ) < 0 ) ) {
                        // code = "en";
                        code=isSweepstakes?"en_ss":"en";

                    }
                }
            }
            else{
                if(isSweepstakes){
                    code="en_ss";
                }
            }

            LocalizationManager.languageCode = code;
        }

        /**
         * Callback when the "OK" button in the insufficent funds dialog is clicked
         */
        private onInsufficientFundsOK(): void {
            Message.post( Zen.Slots.CasinoAdapterMessage.INSUFFICIENT_FUNDS_OK );
        }

        /**
     * Sends a static Feature Buy analytics event using the current spin context.
     * @param info The spin information object (should contain spinMethod, isStopPressed, isQuickSpin).
     */
    private sendStaticFeatureBuyAnalytics(info: { spinMethod?: number; isStopPressed?: boolean; isQuickSpin?: boolean }): void {
        // Build local context for analytics (reserved for future use)
        const localContext: any = {};

        const model = this._model;
        if (!model || !model.gameApi || !model.gameApi.analytics || !model.gameApi.analytics.event) {
            Zen.Diagnostics && Zen.Diagnostics.error && Zen.Diagnostics.error("TitanClient.sendStaticFeatureBuyAnalytics: analytics.event not available.");
            return;
        }

        const BUY_FEATURE_ABBREV_KEY = 'F';
        const BUY_FEATURE_OPTION_KEY = 'F_BF_OP';
        const TRANSACTION_ID_KEY = 'transactionid';

        const selected = Zen.DataManager.getValue<number>(Game.General.Data.SELECTED_FEATURE_BUY_OPTION);
        if (selected === undefined) {
            try { zenDiagnostics.log('TitanClient.sendStaticFeatureBuyAnalytics: no selected feature buy option'); } catch (e) {}
            return;
        }
        let serviceOptions: Zen.Slots.IPurchaseOptionCollection = Zen.DataManager.getValue(Zen.Slots.GameServiceData.PURCHASE_OPTION_COLLECTION);
        if (!serviceOptions || !serviceOptions.options ){
            try { zenDiagnostics.log('TitanClient.sendStaticFeatureBuyAnalytics: no serviceOptions'); } catch (e) {}
            return;
        }
        let purchaseOptions = serviceOptions.options;

        let selectedOption = purchaseOptions[selected];
        if (!selectedOption) {
            try { zenDiagnostics.log('TitanClient.sendStaticFeatureBuyAnalytics: no selectedOption'); } catch (e) {}
            return;
        }
        // console.log('[Debug] TitanClient.sendStaticFeatureBuyAnalytics: selected option', selected, serviceOptions);

        const optionMap: {[key: number]: string} = {
            0: `FS_STD:${selectedOption.multiplier}`,      // BuyFreeSpinsStandard - normal free spins buy
            1: `FS_SUPER:${selectedOption.multiplier}`,   // BuyFreeSpinsSuper - super free spins buy
            2: `FS_MYSTERY:${selectedOption.multiplier}`, // BuyFreeSpinsMystery - mystery free spins buy
        };

        const formattedBuyFeatureOption = optionMap[selected] ?? `Unknown${selected}:${selectedOption.multiplier}`;
        const buyFeatureAbbreviation = 'BF';

        const gameAnalytics = model.gameApi.analytics;
        try {
            gameAnalytics.setContextData(BUY_FEATURE_ABBREV_KEY, buyFeatureAbbreviation);
            gameAnalytics.setContextData(BUY_FEATURE_OPTION_KEY, formattedBuyFeatureOption);
            gameAnalytics.setContextData(TRANSACTION_ID_KEY, model.transactionId);

            const analyticsEventData: IAnalyticsEventData = {
                id: 5000,
                local: localContext,
                name: '',
                session: [BUY_FEATURE_ABBREV_KEY, BUY_FEATURE_OPTION_KEY, TRANSACTION_ID_KEY]
            };

            gameAnalytics.event(analyticsEventData);
        } catch (e) {
            Zen.Diagnostics && Zen.Diagnostics.error && Zen.Diagnostics.error('TitanClient.sendStaticFeatureBuyAnalytics failed: ' + String(e));
        }
    }

        /**
         * Call V's analytics to send the "first interaction" event
         *
         * This code is provided more or less as-is from Derivco... Don't like it, but not messing with it.
         */
        private sendFirstInteractionEvent(): void {
            if ( !this._didFirstInteraction && this._preloaderRemoved ) {
                let analyticsEventData: IAnalyticsEventData = {
                    id: 203
                };

                let startTime: number;

                // If the browser supports the Navigation Timing 2 and HR Time APIs, use
                // them, otherwise fall back to the Navigation Timing 1 API.
                if ( window.PerformanceNavigationTiming && performance.timeOrigin ) {
                    const ntEntry = performance.getEntriesByType( 'navigation' )[0];
                    startTime = ( ntEntry.startTime + performance.timeOrigin );
                } else {
                    startTime = performance.timing.navigationStart;
                }

                const endTime = Date.now(); // Must be in milliseconds
                const duration = Math.floor( endTime - startTime );

                this._model.gameApi.analytics.timing( analyticsEventData, duration );

                this.unregisterSubscriptions( [
                    Zen.ClientServiceMessage.FIRST_INTERACTION,
                    Zen.SystemMessage.WINDOW_MOUSE_DOWN,
                    Zen.SystemMessage.KEY_DOWN
                ] );

                this._didFirstInteraction = true;
            }
        }

        private removeContainer( containerId: string ): void {
            if ( containerId ) {
                const container = document.getElementById( containerId );
                if ( container ) {
                    container.parentElement.removeChild( container );
                }
            }
        }

        /**
         * Hide the Game Owned Preloader.
         */
        private removePreloader(): void {
            let container: HTMLElement;

            this._model.gameApi.progress.completeProgressBar();

            container = document.getElementById( PreloaderContainer.GAME );
            if ( container ) {
                container.classList.remove( "visuallyhidden" );
            }

            this.removeContainer( PreloaderContainer.FOOTER_PARENT );
            this.removeContainer( PreloaderContainer.PRELOAD );
            this.removeContainer( PreloaderContainer.MAIN );
            this.removeContainer( PreloaderContainer.PROGRESS_BAR );

            this._preloaderRemoved = true;
        }

        private setVisibleBalance( value: number, fromTopBar: boolean = false ): void {
            Message.postPriority( Zen.Slots.FinancialMessage.SET_CONSOLE_CREDITS_TEXT, { text: value, time: 0 } );
            if ( !fromTopBar ) {
                this._model.gameApi.balances.balanceChanged( value );
                Message.post( Zen.Slots.ClientMessage.UPDATE_BALANCE, value );
            }
        }

        private onFullscreenOverlayShown(): void {
            this._isFullscreenOverlayShown = true;
            Message.post( Zen.FullscreenMessage.ENTERED );
            Message.post( Zen.FullscreenMessage.OVERLAY_SHOWN );
        }

        private onFullscreenOverlayRemoved(): void {
            this._isFullscreenOverlayShown = false;
            Message.post( Zen.FullscreenMessage.EXITED );
            Message.post( Zen.FullscreenMessage.OVERLAY_REMOVED );
        }

        private onSoundEnabled(): void {
            Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL, true );
            Message.post( CasinoAdapterMessage.SOUNDS_ENABLED );
        }

        private onSoundDisabled(): void {
            Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SOUND_ENABLE_ALL, false );
            Message.post( CasinoAdapterMessage.SOUNDS_DISABLED );
        }

        private onRequestForPause( arg: any ): void {
            this._isOverlayActive = true;

            // Force an autoplay stop if UI is interrupted or blocked
            if ( !this._model.preparingAutoPlay ) {
                Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.INTERRUPT );
            }
        }

        private onRequestForResume( arg: any ): void {
            this._isOverlayActive = false;
        }

        // "Mega Win" support

        private onMegaWinTriggered( msg: Zen.IMessage ): boolean {
            this._isMegaWinPending = true;
            return true;
        }

        private onShowMegaWin( msg: Zen.IMessage ): boolean {
            this._isMegaWinPending = false;

            const cashedInAmount = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.AUTO_CASHED_IN_BALANCE );
            if ( cashedInAmount > 0 ) {
                const remainingBalanceAmount = (
                    this._lastPacketBalance ??
                    Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET ) ??
                    Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE )
                );

                const summaryDetails: IMegaWinSummaryDetails = {
                    hasBanking: this._model.clientOptions[CasinoAdapterOptions.HAS_BANKING],
                    cashedInAmount: Zen.CurrencyManager.formatCurrency( cashedInAmount ),
                    remainingBalanceAmount: Zen.CurrencyManager.formatCurrency( remainingBalanceAmount ),
                    totalBalanceAmount: Zen.CurrencyManager.formatCurrency( cashedInAmount + remainingBalanceAmount ),
                };

                this.gameApi.display.displayMegaWinSummary( summaryDetails )
                    .then( this.onMegaWinSummaryClosed.bind( this ) )
                    .catch( this.onMegaWinSummaryCatch.bind( this ) );

                this._model.gameApi.gameplay.allowImportantMessages();
            }

            return true;
        }

        private onMegaWinSummaryCatch(): void {
            zenDiagnostics.warn( "TitanClient.displayMegaWinSummary  promise rejected" );
            this.onMegaWinSummaryClosed();
        }

        private onMegaWinSummaryClosed(): void {
            this._isMegaWinPending = false;
            Message.post( Zen.Slots.ProgressiveMessage.MEGA_WIN_COMPLETE );
        }

        // Gameplay handling

        /**
         * This message should ALWAYS be sent prior to a packet request, and the
         * {GameplayRequest} object should specify if it's a wagered spin or if it's
         * in a feature
         * @param msg
         */
        private onGameplayActionRequest( msg: Zen.IMessage ): boolean {
            let promise: Promise<string>;

            if ( this._gameplayStartBalance === undefined ) {
                this._gameplayStartBalance = (
                    Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET ) ??
                    Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE )
                );
            }

            if ( msg.parcel ) {
                this._gameplayRequest = ( msg.parcel as Zen.Slots.GameplayRequest );
            }

            if ( !this._gameplayRequest ) {
                zenDiagnostics.error( "TitanClient: onGameplayActionRequest called without gameplayRequest" );
            }

            if ( this._isOverlayActive && this._gameplayRequest.requestType !== Zen.Slots.RequestType.FEATURE_REFRESH ) {
                this._gameplayRequest = undefined;

                // Force an autoplay stop if UI is interrupted or blocked
                Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.INTERRUPT );

                promise = this._model.gameApi.gameplay.allowImportantMessages();
                promise.then( this.onGameplayStartDenied.bind( this ) );
            } else {
                if ( this._gameplayRequest.isWagered && this.hasActiveFeatures ) {
                    zenDiagnostics.warn( "TitanClient.onGameplayActionRequest: New wager requested with active features", this._activeFeatures );
                }

                if ( this._gameplayRequest.requestType === Zen.Slots.RequestType.FEATURE_REFRESH ) {
                    this._gameplayRequest = undefined;

                    promise = this._model.gameApi.gameplay.allowImportantMessages();
                    promise.then( this.onAllowImportantMessagesComplete.bind( this ) );
                } else if ( this._gameplayRequest.isWagered ) {
                    promise = this._model.gameApi.gameplay.whenGameCanAct();
                    promise.then( this.onGameplayStartAllowed.bind( this ) ).catch( this.onGameplayStartDenied.bind( this ) );
                } else {
                    promise = this._model.gameApi.gameplay.allowImportantMessages();
                    promise.then( this.onGameplayStartAllowed.bind( this ) );
                }
            }

            return true;
        }

        private onAllowImportantMessagesComplete(): void {
            // Do nothing
        }

        private onGameplayStartAllowed(): void {

            const currentGameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const isFreeSpinsCompleteState = (
                currentGameState === Zen.Slots.GameStates.FREE_SPINS_COMPLETE ||
                currentGameState === Zen.Slots.GameStates.SUPER_FREE_SPINS_COMPLETE ||
                currentGameState === Zen.Slots.GameStates.MAX_FREE_SPINS_COMPLETE
            );
            // Skip tryWager for non-wagered requests during free-spins-complete transitions.
            // This defers the Titan sweepstakes payout-limit popup to after the free spins
            // summary modal is shown and the game has fully transitioned back to base game.
            // For wagered spins (isWagered = true), tryWager is always called regardless.
            // if ( this._gameplayRequest.isWagered || this._gameplayRequest.requestType !== "FreeSpin" ) {
            if ( this._gameplayRequest.isWagered || !isFreeSpinsCompleteState ) {
                if ( !this._model.gameApi.gameplay.tryWager( this._gameplayRequest.wager ) ) {
                    this.onGameplayStartDenied();
                    return;
                }
            }

            this._model.gameIsBusy = true;

            let messageCode: string = this._gameplayRequest.actionAllowedMessage;
            Zen.Message.post( messageCode ?? Zen.Slots.GameplayMessage.ON_ACTION_ALLOWED );
        }

        private onGameplayStartDenied(): void {
            let messageCode: string;

            if ( this._gameplayRequest ) {
                messageCode = this._gameplayRequest.actionDeniedMessage;

                this._model.gameApi.gameplay.actionFinished();
                this._gameplayRequest = undefined;
            }

            Zen.Message.post( messageCode ?? Zen.Slots.GameplayMessage.ON_ACTION_DENIED );
        }

        /**
         * This message should only be sent by the game when the action is complete
         * @param msg
         */
        private onGameplayActionComplete( msg: Zen.IMessage ): boolean {
            if ( !this._gameplayRequest ) {
                zenDiagnostics.error( "TitanClient: onGameplayActionComplete called without gameplayRequest" );
            }

            this._gameplayStartBalance = undefined;

            const packetBalance = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE_PACKET );
            if ( packetBalance !== undefined ) {
                this.setVisibleBalance( packetBalance );

                // Reset internal balances to what the packet says
                Zen.DataManager.setValue( Zen.Slots.FinancialData.BALANCE, packetBalance );
            }

            let context: any = msg.parcel;
            if ( context.wagerComplete ) {
                let winAmount = Number( context.totalWinAmount );
                if ( isNaN( winAmount ) ) {
                    winAmount = 0;
                }

                let actualWager: number;
                if ( this._gameplayRequest.currentOffer !== undefined ) {
                    actualWager = 0;
                } else if ( this._gameplayRequest.isWagered ) {
                    actualWager = this._gameplayRequest.wager;
                } else {
                    actualWager = (
                        Zen.DataManager.getValue<number>( Zen.Slots.BetData.LAST_KNOWN_WAGER ) ??
                        Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE )
                    );
                }

                this._model.gameApi.gameplay.wagerFinished( actualWager, winAmount );
                this._model.gameApi.gameplay.actionFinished();
                this._model.gameIsBusy = false;
            }

            this._gameplayRequest = undefined;

            return true;
        }

        private onGameplayFeatureStarted( msg: Zen.IMessage ): boolean {
            const featureName = String( msg.parcel );
            if ( this._activeFeatures[featureName] === true ) {
                zenDiagnostics.error( "TitanClient.onGameplayFeatureStarted: Feature is already started : " + featureName );
            }

            this._activeFeatures[featureName] = true;
            this._model.gameApi.gameplay.featureStarting( featureName );

            zenDiagnostics.info( "[FEATURE_STARTED]: " + featureName, this._activeFeatures );
            return true;
        }

        private onGameplayFeatureComplete( msg: Zen.IMessage ): boolean {
            const featureName = String( msg.parcel );
            if ( this._activeFeatures[featureName] !== true ) {
                zenDiagnostics.error( "TitanClient.onGameplayFeatureComplete: Feature was never started : " + featureName );
            }

            delete this._activeFeatures[featureName];
            this._model.gameApi.gameplay.featureFinished( featureName );

            // zenDiagnostics.info( "[FEATURE_COMPLETED]: " + featureName, this._activeFeatures );
            return true;
        }

        private get hasActiveFeatures(): boolean {
            return ( Object.keys( this._activeFeatures ).length > 0 );
        }

        // ***** SAFE AREA / VIEWPORT IMPLEMENTATION

        private initializeViewport(): void {
            this._model.safeArea = this._model.gameApi.viewport.getSafeAreas();
            this._model.gameApi.viewport.registerForSafeAreasChanged( this.onSafeAreaChanged.bind( this ) );
            this._model.viewportOffsets = this._model.gameApi.viewport.getOffsets();
            this._model.gameApi.viewport.registerForOffsetsChanged( this.onViewportOffsetChanged.bind( this ) );

            this.subscribe( SystemMessage.WINDOW_SIZE_CHANGED, this.onWindowSizeChanged.bind( this ) );
        }

        private onViewportOffsetChanged( offsets?: IViewportOffsets ): void {
            if ( offsets !== undefined ) {
                this._model.viewportOffsets = offsets;

                BrowserManager.onWindowResize();
                Message.post( Zen.ViewportMessage.RECALCULATE );
            } else {
                this._model.viewportOffsets = this.gameApi.viewport.getOffsets();
            }
        }

        private onSafeAreaChanged( safeArea?: ISafeAreas ): void {
            if ( safeArea !== undefined ) {
                this._model.safeArea = safeArea;
                Message.post( Zen.ViewportMessage.RECALCULATE );
            } else {
                this._model.safeArea = this.gameApi.viewport.getSafeAreas();
            }
        }

        private getSafeAreas(): Padding {
            this._model.safeArea = this.gameApi.viewport.getSafeAreas();

            return {
                top: ( this._model.safeArea?.topSafeArea ?? 0 ),
                bottom: ( this._model.safeArea?.bottomSafeArea ?? 0 ),
                left: ( this._model.safeArea?.leftSafeArea ?? 0 ),
                right: ( this._model.safeArea?.rightSafeArea ?? 0 )
            } as Padding;
        }

        private getViewportOffsets(): Padding {
            this._model.viewportOffsets = this.gameApi.viewport.getOffsets();

            return {
                top: ( this._model.viewportOffsets?.topOffset ?? 0 ),
                bottom: ( this._model.viewportOffsets?.bottomOffset ?? 0 ),
                left: ( this._model.viewportOffsets?.leftOffset ?? 0 ),
                right: ( this._model.viewportOffsets?.rightOffset ?? 0 )
            } as Padding;
        }

        private onWindowSizeChanged( msg?: IMessage ): boolean {
            this.onViewportOffsetChanged();
            this.onSafeAreaChanged();
            Message.post( Zen.ViewportMessage.RECALCULATE );
            return true;
        }

        private onHideOverlays( msg: Zen.IMessage ): boolean {
            if ( this._overlayCount === 0 ) {
                this._model.gameApi.display.hideOptionalOverlays();
            }
            this._overlayCount++;
            return true;
        }

        private onShowOverlays( msg: Zen.IMessage ): boolean {
            if ( this._overlayCount > 0 ) {
                this._overlayCount--;
                if ( this._overlayCount === 0 ) {
                    this._model.gameApi.display.showOptionalOverlays();
                }
            }
            return true;
        }

        /**
         * Returns whether the alternative menu position is to be used
         */
        private getAlternativeMenuPosition(): boolean {
            /* DEBUG_START */
            let ruleSetData = Zen.AssetManager.getAssetData( Zen.CoreAsset.RULE_SET );
            if ( Zen.Utilities.exists( ruleSetData?.alternativeMenuPositionForced ) ) {
                return Boolean( ruleSetData.alternativeMenuPositionForced );
            }
            /* DEBUG_END */

            return Boolean( this._model.gameApi.config.alternativeMenuPosition() );
        }
    }
}