/// <reference path="TitanCommon.ts" />
/// <reference path="../enums/GamingSystem.ts" />

// Titan global containers, possibly contains debug info
declare var titan: any;
declare var titanConfig: any;

module Zen.CasinoSystemAdapter {

    /**
     * Data model for the Titan Client, shared between the TitanClient core class and the autoplay manager
     */
    export class TitanDataModel extends BaseSubscribable {

        private _gameStartupConfig: any;

        /**
         * The common V configuration file
         */
        public config: TitanConfiguration;

        /**
         * The Titan API interface
         */
        public gameApi: any;

        /**
         * The unique game ID
         */
        public uniqueGameId: string;

        /**
         * The detected client mode
         */
        public clientMode: string;

        /**
         * The detected language code
         */
        public languageCode: string;

        /**
         * Collection of client option settings
         */
        public clientOptions: Dictionary<any> = {};

        /**
         * The Titan API vesion
         */
        public apiVersion: number;

        /**
         * Has the game currently in a "busy" state (from the time reels start until win presentation; includes features)
         */
        public gameIsBusy: boolean = false;

        /**
         * TRUE if any sort of overlay (autoplay custom, for example) is present. Not an exact science, I'm afraid.
         */
        public overlayPresent: boolean = false;

        /**
         * The transaction ID of the last request. Used by analytics
         */
        public transactionId: number;

        /**
         * TRUE if autoplay is initializing, such as when the "custom" dialog is up.
         * Used to prevent an autoplay interrupt because of a wager pause.
         */
        public preparingAutoPlay: boolean = false;

        /**
         * List of system menu options
         */
        public systemMenu: Zen.Slots.ISystemMenuItem[];

        /**
         * Safe area, as provided by Titan callback
         */
        public safeArea: ISafeAreas;

        /**
         * Viewport offsets, as provided by Titan callback
         */
        public viewportOffsets: IViewportOffsets;

        /**
         * The name of the gaming system... either "veyron" or "forge"
         * @type {GamingSystem}
         */
        public gamingSystem: GamingSystem;

        /**
         * Constructor for the V data model
         * @param config The V configuration
         */

        public constructor( config: TitanConfiguration ) {
            super();

            this.config = config;
            this.gameApi = config.gameApi;

            this.clientOptions = {};
        }

        /**
         * Initialize all the values in the data model
         */
        public initializeDataModel(): void {

            try {
                this._gameStartupConfig = ( window as any ).getGameStartupConfig();
            } catch {
                this._gameStartupConfig = undefined;
            }

            // ********************************************************************************************
            // This is all very experimental and most likely to change... or disappear entirely.
            try {
                let titanInfo: any;
                if ( ( typeof titanConfig !== "undefined" ) && Utilities.exists( titanConfig.system ) ) {
                    titanInfo = titanConfig.system;
                } else if ( ( typeof titan !== "undefined" ) && Utilities.exists( titan?.debug?.titanStartupInfo ) ) {
                    titanInfo = titan.debug.titanStartupInfo;
                }

                if ( Utilities.exists( titanInfo ) ) {
                    if ( Utilities.exists( titanInfo.appVersion ) ) {
                        this.clientOptions[CasinoAdapterOptions.CLIENT_VERSION] =
                            "Titan_" + String( titanInfo.appVersion );

                        const parts: string[] = String( titanInfo.appVersion ).split( "." );
                        if ( parts.length >= 2 ) {
                            this.apiVersion = Number( parts[0] + "." + parts[1] );
                            if ( parts.length === 3 ) {
                                this.apiVersion += ( Number( parts[2] ) / 1000 );
                            }

                            // Safeguard
                            if ( isNaN( this.apiVersion ) ) {
                                this.apiVersion = undefined;
                            }
                        }
                    }

                    if ( Utilities.exists( titanInfo.brand ) ) {
                        this.clientOptions[CasinoAdapterOptions.LOBBY_NAME] = String( titanInfo.brand );
                    }
                }
            } catch {
                delete this.clientOptions[CasinoAdapterOptions.LOBBY_NAME];
                delete this.clientOptions[CasinoAdapterOptions.CLIENT_VERSION];
            }

            if ( this.clientOptions[CasinoAdapterOptions.CLIENT_VERSION] === undefined ) {
                this.clientOptions[CasinoAdapterOptions.CLIENT_VERSION] = "Titan_Unknown";
            }

            // "getBrand" is flagged as deprecated, so safeguard the call for if and when it vanishes
            if ( this.clientOptions[CasinoAdapterOptions.LOBBY_NAME] === undefined ) {
                try {
                    this.clientOptions[CasinoAdapterOptions.LOBBY_NAME] = this.gameApi.config.getBrand();
                } catch {
                    this.clientOptions[CasinoAdapterOptions.LOBBY_NAME] = "unknown";
                }
            }

            // ********************************************************************************************

            this.clientOptions[CasinoAdapterOptions.MODULE_ID] = String( this.gameApi.config.moduleId() );
            this.clientOptions[CasinoAdapterOptions.CLIENT_ID] = String( this.gameApi.config.clientId() );
            this.clientOptions[CasinoAdapterOptions.CLIENT_TYPE_ID] = String( this.gameApi.config.clientTypeId() );
            this.clientOptions[CasinoAdapterOptions.CASINO_ID] = String( this.gameApi.config.productId() );

            this.clientOptions[CasinoAdapterOptions.PUBLISHER_ID] = String( this.gameApi.config.publisher() );

            if ( this.clientMode === undefined ) {
                switch ( ZenPreloader.Preloader.deviceType ) {
                    case "desktop":
                        this.clientMode = DeviceClientType.DESKTOP;
                        break;
                    case "mobile":
                    case "tablet":
                        this.clientMode = DeviceClientType.MOBILE;
                        break;
                }
            }
            if ( this.clientMode === undefined ) {
                if ( Zen.DeviceCapabilities.deviceType === Zen.DeviceType.DESKTOP ) {
                    this.clientMode = DeviceClientType.DESKTOP;
                } else {
                    this.clientMode = DeviceClientType.MOBILE;
                }
            }

            this.languageCode = String( this.gameApi.config.language() ).toLowerCase();
            /*           
             * We have been instructed by Derivco to handle these cases where the language provided doesn't
             * exactly match the language we are expecting. - DF
             */
            if ( this.languageCode === "zh" ) {
                this.languageCode = "zh-cn";
            } else if ( this.languageCode === "pt-pt" ) {
                this.languageCode = "pt";
            }

            this.clientOptions[CasinoAdapterOptions.CURRENCY_ISO_CODE] = this.gameApi.player.currencyIsoCode();

            this.clientOptions[CasinoAdapterOptions.HAS_SOUND_CONTROLS] =
                this.gameApi.config.soundSupported() && !this.gameApi.config.hideSoundControls();

            if ( this.gameApi.player.isPracticePlay() ) {
                this.clientOptions[CasinoAdapterOptions.USER_TYPE] = UserLoginType.PRACTICE;
                this.clientOptions[CasinoAdapterOptions.USER_HASH] = String( UserLoginType.PRACTICE );
            } else if ( this.gameApi.player.isDemoPlay() ) {
                this.clientOptions[CasinoAdapterOptions.USER_TYPE] = UserLoginType.DEMO;
                this.clientOptions[CasinoAdapterOptions.USER_HASH] = String( UserLoginType.DEMO );
            } else {
                this.clientOptions[CasinoAdapterOptions.USER_TYPE] = UserLoginType.REAL;
                this.clientOptions[CasinoAdapterOptions.USER_HASH] = String( this.gameApi.player.userHash() );
            }

            this.clientOptions[CasinoAdapterOptions.PLAY_FOR_REAL_ENABLED] = Boolean( this.gameApi.player.showWinRealMoney() );
            this.clientOptions[CasinoAdapterOptions.HAS_PLAYER_PROTECTION] = Boolean( this.gameApi.navigation.isPlayerProtectionAvailable() );
            this.clientOptions[CasinoAdapterOptions.HAS_RESPONSIBLE_GAMING] = Boolean( this.gameApi.navigation.isResponsibleGamingAvailable() );
            this.clientOptions[CasinoAdapterOptions.HAS_LOBBY] = Boolean( this.gameApi.navigation.isLobbyAvailable() );
            this.clientOptions[CasinoAdapterOptions.HAS_BONUS_BUBBLE] = Boolean( this.gameApi.config.showBonusBubble() );
            this.clientOptions[CasinoAdapterOptions.HAS_BANKING] = Boolean( this.gameApi.navigation.isBankingAvailable() );

            // **********************************************************************************
            // New API calls as of Titan 3.12
            // **********************************************************************************
            if ( Utilities.exists( this.gameApi.config.studioDetailAllowed ) ) {
                this.clientOptions[Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED] = this.gameApi.config.studioDetailAllowed();
            } else if ( Utilities.exists( this._gameStartupConfig?.enablePoweredBy ) ) {
                this.clientOptions[Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED] = Boolean( this._gameStartupConfig.enablePoweredBy );
            } else {
                // This is deprecated in Titan 3.12+... Should never come to this.
                this.clientOptions[Zen.Slots.ClientData.STUDIO_DETAIL_ALLOWED] = this.gameApi.config.showPoweredBy();
            }

            if ( this._gameStartupConfig ) {
                this.clientOptions[CasinoAdapterOptions.LAUNCH_CONTEXT] = (
                    Zen.Utilities.exists( this._gameStartupConfig.launchContext ) ?
                        String( this._gameStartupConfig.launchContext ).toLowerCase() :
                        undefined
                );

                this.clientOptions[CasinoAdapterOptions.IS_IOS_NATIVE] =
                    ( String( this._gameStartupConfig.launchContext ).toLowerCase() === "iosbundled" );
            } else {
                this.clientOptions[CasinoAdapterOptions.LAUNCH_CONTEXT] = "local";
                this.clientOptions[CasinoAdapterOptions.IS_IOS_NATIVE] = false;
            }

            if ( this.clientOptions[CasinoAdapterOptions.IS_IOS_NATIVE] ) {
                this.clientMode = DeviceClientType.MOBILE;
            }
            // **********************************************************************************

            this.clientOptions[CasinoAdapterOptions.DISABLE_TUTORIAL] = this.gameApi.config.hideTutorial();

            this.clientOptions[RuleSetOptions.QUICK_STOP_AVAILABLE] = !this.gameApi.config.hideStop();
            this.clientOptions[RuleSetOptions.QUICK_SPIN_AVAILABLE] = this.gameApi.config.quickSpinAllowed();
            this.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] = ( this.gameApi.config.spinDelay() / 1000.0 );

            // ******************************************************************

            if ( Zen.Utilities.exists( this.gameApi.config.gamingSystem ) ) {
                this.gamingSystem = ( this.gameApi.config.gamingSystem().toLowerCase() as GamingSystem );
            } else {
                this.gamingSystem = GamingSystem.VEYRON;
            }

            // ******************************************************************

            this.subscribe( RuleSetMessage.LOADED, this.onRuleSetLoaded.bind( this ) );
        }

        /**
         * Get a configuration key from the client
         * @param key The key to retrieve
         */
        public getClientOption<T>( key: string ): T {
            return ( this.clientOptions[key] as T );
        }

        /**
         * Generates an array of the system menu
         */
        public generateSystemMenu(): void {
            let list: Zen.Slots.ISystemMenuItem[] = [];

            for ( let menuItem of MENU_ITEMS_AVAILABLE ) {
                if ( menuItem.apiQuery ) {
                    if (
                        !this.gameApi.navigation[menuItem.apiQuery] ||
                        !this.gameApi.navigation[menuItem.apiQuery]()
                    ) {
                        continue;
                    }
                }

                let localizedText = LocalizationManager.getString( menuItem.textLabel, menuItem.id, false );
                let systemMenuItem: Zen.Slots.ISystemMenuItem = {
                    id: menuItem.id,
                    text: localizedText,
                    description: localizedText,
                    enabled: true
                };
                list.push( systemMenuItem );
            }

            this.systemMenu = list;
        }

        /**
         * Checks the version of the Titan API, returns FALSE if below the version provided.
         * If Titan version number was not available, always returns TRUE.
         * @param version Version to compare again
         */
        public checkVersion( version: number ): boolean {
            return ( isNaN( version ) || isNaN( this.apiVersion ) || ( this.apiVersion >= version ) );
        }

        /**
         * Respond to RuleSet.json being loaded.
         * @param msg The AssetLoaded message, where the parcel is the asset
         */
        private onRuleSetLoaded( msg: IMessage ): boolean {
            let value: any;

            value = DataManager.getValue( RuleSetData.VALUE, "bonusBubbleEnabled" );
            if ( value === false ) {
                this.clientOptions[CasinoAdapterOptions.HAS_BONUS_BUBBLE] = false;
            }

            if ( this.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] === undefined ) {
                value = DataManager.getValue<number>( RuleSetData.VALUE, "defaultSpinTime" );
                this.clientOptions[RuleSetOptions.MINIMUM_SPIN_TIME] = ( isNaN( value ) ? 0.0 : value );
            }

            // Override for whether quick stop is available. Will only override to false. Otherwise respects the V config.
            value = DataManager.getValue( RuleSetData.VALUE, "quickStopAvailable" );
            if ( value === false ) {
                this.clientOptions[RuleSetOptions.QUICK_STOP_AVAILABLE] = false;
            }

            // Override for whether quick spin is available. Will only override to false. Otherwise respects the V config.
            value = DataManager.getValue( RuleSetData.VALUE, "quickSpinAvailable" );
            if ( value === false ) {
                this.clientOptions[RuleSetOptions.QUICK_SPIN_AVAILABLE] = false;
            }

            return true;
        }
    }
}