/// <reference path="../enums/progressiveType.ts" />

module Game {

    /**
     * The GameDataContainer is a data container which stores any values relevant to this game.
     */
    export class GameDataContainer extends Zen.Slots.BaseGameDataContainer<GameDataConfig> {

        /**
         * The name of the primary symbol matrix.
         */
        public static readonly SYMBOL_MATRIX_NAME: string = "symbolMatrix";

        /**
         * The name of the bonus symbol matrix which spins horizontally.
         */
        public static readonly BONUS_SYMBOL_MATRIX_NAME: string = "bonusSymbolMatrix";

        /**
         * The timings for the game.
         */
        public static timings: IGameTimings;

        /**
         * The names of the feature symbols.
         */
        public static readonly FEATURE_SYMBOL_NAMES: string[] = ["Scatter", "Scatter1", "Scatter2", "Scatter3", "Scatter4", "Scatter5"];

        /**
         * Utility array that can be checked against to determine if the game is currently in base game.
         * This is based on if we would be in base game when finishing the round in the given game state.
         */
        public static readonly BASE_GAME_END_ROUND_STATES: GameStates[] = [
            GameStates.BASE_GAME,
            GameStates.BONUS_STARTED_BASE_GAME,
            GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME,
            GameStates.FREE_SPINS_STARTED
        ];

        /**
         * Utility array that can be checked against to determine if the game is currently in free spins.
         * This is based on if we would be in free spins when starting the round in the given game state.
         */
        public static readonly FREE_SPINS_START_ROUND_STATES: GameStates[] = [
            GameStates.FREE_SPINS,
            GameStates.FREE_SPINS_STARTED,
            GameStates.BONUS_COMPLETE_FREE_SPINS
        ];

        /**
         * Utility array that can be checked against to determine if the game is currently in a feature on load.
         */
        public static readonly IN_FEATURE_ON_LOAD_STATES: GameStates[] = [
            GameStates.FREE_SPINS_STARTED,
            GameStates.FREE_SPINS,
            GameStates.BONUS_STARTED_BASE_GAME,
            GameStates.BONUS_STARTED_FREE_SPINS,
            GameStates.BONUS_ACTIVE,
            GameStates.BONUS_ACTIVE_FREE_SPINS,
            GameStates.BONUS_COMPLETE_BASE_GAME,
            GameStates.BONUS_COMPLETE_FREE_SPINS,
            GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME
        ];

        /**
         * List of Client IDs that do NOT allow special branding
         */
        // public static readonly DGC_CLIENT_ID_LIST: string[] = ["40301", "50301", "2"];

        private _startupBetValid: boolean;
        private _initialFreeGamesOffer: Zen.Slots.IFreeGameInfo;
        private _currentMultiplier: number = 1;
        private _currentFeature: GameFeature;

        /**
         * Map of Module IDs to the type of progressive jackpot they represent
         * If Module ID is not in this collection, it's not a progressive jackpot
         */
        private _progressiveMap: Zen.Dictionary<Game.Progressive.Types>;

        /**
         * Creates a new GameDataContainer.
         */
        public constructor() {
            super();

            this._name = "PoseidonGameDataContainer";
            this.subscribe( Zen.Slots.FinancialMessage.VALIDATE_BET, this.onValidateBet.bind( this ) );

            this.subscribe( Zen.Slots.Messages.GAME_START_ROUND, this.onGameStartRound.bind( this ) );
        }

        /**
         * Gets a value from the game model.
         * @param propertyName Property name
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return undefined;
                }
            }

            let value: any;

            switch ( propertyName ) {
                case General.Data.WINS_INCLUDES_HIGH1:
                    value = this.winSequenceIncludesHigh1Symbols();
                    break;

                case General.Data.CURRENT_FEATURE:
                    value = this._currentFeature;
                    break;

                case General.Data.INITIAL_FREE_GAMES_OFFER:
                    value = this._initialFreeGamesOffer;
                    break;

                case General.Data.DATA_CONFIG:
                    value = this._config;
                    break;

                case General.Data.STARTUP_BET_VALID:
                    value = ( this._startupBetValid !== false ) && Zen.DataManager.getValue( Zen.Slots.BetData.IS_BET_VALID );
                    break;

                case General.Data.CURRENT_MULTIPLIER:
                    value = this._currentMultiplier;
                    break;

                case General.Data.WIN_MULTIPLE:
                    let betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
                    const runningWin = Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_WIN );
                    value = ( runningWin / betSize );
                    break;

                case General.Data.TOTAL_WIN_MULTIPLE:
                    betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
                    const runningTotalWin = Zen.DataManager.getValue<number>( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN );
                    value = ( runningTotalWin / betSize );
                    break;

                case General.Data.ALLOW_MEGAWAYS_BRANDING:
                    /*
                    const clientId = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.CLIENT_ID );
                    value = ( GameDataContainer.DGC_CLIENT_ID_LIST.indexOf( clientId ) < 0 );
                    */
                    value = true; // MegaWays branding is allowed in DGC markets
                    break;

                case General.Data.IS_IN_FREESPINS: {
                    const gameState: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );

                    value = ( ( gameState !== GameStates.BASE_GAME ) && ( gameState !== GameStates.FREE_SPINS_STARTED ) );
                    break;
                }

                case General.Data.PROGRESSIVE_TYPE: {
                    this.initializeProgressiveMap();
                    const moduleID = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.MODULE_ID );
                    value = this._progressiveMap[moduleID];
                    break;
                }
                case General.Data.IS_PROGRESSIVE: {
                    this.initializeProgressiveMap();
                    const moduleID = Zen.DataManager.getValue<string>( Zen.Slots.CasinoAdapterData.MODULE_ID );
                    value = ( this._progressiveMap[moduleID] !== undefined );
                    break;
                }
                case General.Data.LANGUAGE_CODE: {
                    value = Zen.LocalizationManager.languageCode;
                    break;
                }

                case General.Data.VOICE_OVERS_ENABLED:
                    if ( Zen.DataManager.getValue<boolean>( Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_REQUIRED ) ) {
                        const lang = Zen.DataManager.getValue<string>( Zen.Slots.RegulatoryData.REGIONAL_VOICE_OVER_LANGUAGE );
                        value = ( this._config.voiceOverLanguages.indexOf( lang ) >= 0 );
                    }
                    else {
                        value = true;
                    }
                    break;

                default:
                    value = super.getValue( propertyName, data );
                    break;
            }

            return ( value as T );
        }

        /**
         * Sets a value on the game model.
         * @param propertyName Property name
         * @param value Value to set
         * @param param Optional parameter
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {
            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return false;
                }
            }

            switch ( propertyName ) {

                case General.Data.CURRENT_FEATURE:
                    this._currentFeature = ( value as unknown ) as GameFeature;
                    break;

                case General.Data.INITIAL_FREE_GAMES_OFFER:
                    this._initialFreeGamesOffer = ( value as unknown ) as Zen.Slots.IFreeGameInfo;
                    break;

                case General.Data.STARTUP_BET_VALID:
                    this._startupBetValid = Boolean( value );
                    break;

                case General.Data.CURRENT_MULTIPLIER:
                    this._currentMultiplier = Number( value );
                    break;

                case General.Data.ALLOW_MEGAWAYS_BRANDING:
                case General.Data.DATA_CONFIG:
                case General.Data.IS_PROGRESSIVE:
                    throw new Error( `Attempting to set "${ propertyName }", which is read-only!` );

                case General.Data.WINS_INCLUDES_HIGH1:
                    Zen.Diagnostics.error( `Attempting to set "${ propertyName }", which is read-only!` );
                    break;
                default:
                    super.setValue( propertyName, value, param );
            }

            return undefined;
        }

        /**
         * Called when Zen.Slots.GameData.json is loaded.
         * @param jsonConfiguration The JSON configration from Zen.Slots.GameData.json.
         */
        public onGameDataConfigLoaded( jsonConfiguration: any ): void {
            this._config = new GameDataConfig();

            // Since there are no subsections of this configuration, the entire object is passed.
            this._config.populateFromJson( jsonConfiguration );
            GameDataContainer.timings = this._config.timings;

            // messages
            Zen.MessagePublisher.subscribe( Zen.Slots.AutoPlayMessage.START, this.onAutoPlayStart.bind( this ) );
        }

        /**
         * Handles Zen.Slots.GameData.RESPONSE_RECEIVED. Must call super first.
         * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
         */
        protected onServerReceivedResponse( message: Zen.IMessage ): boolean {
            super.onServerReceivedResponse( message );

            let request = message.parcel as Zen.PacketRequestParcel;

            if ( request.requestType === Zen.Slots.Messages.REQUEST_REFRESH ) {
                Zen.Message.postPriority(
                    Zen.Slots.FinancialMessage.SET_CONSOLE_CREDITS_TEXT,
                    { text: Zen.DataManager.getValue( Zen.Slots.FinancialData.BALANCE ) } );
                Zen.Message.post( Zen.ClientServiceMessage.REFRESH_COMPLETE );
            }

            return true;
        }

        /**
         * Determines if any win sequence included a High1 Symbol
         */
        protected winSequenceIncludesHigh1Symbols(): boolean {
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            if ( spinResult?.cascades ) {
                for ( let cascade of spinResult.cascades ) {
                    if ( cascade?.winSequences?.sequences ) {
                        for ( let sequence of cascade.winSequences.sequences ) {
                            if ( Zen.ArrayUtilities.contains(sequence?.symbols, 'High1' ) ) {
                                return true;
                            }
                        }
                    }
                }
            }
            return false;
        }


        /**
         * Handler for an on validate bet message.
         * @param msg The message received.
         */
        private onValidateBet( message: Zen.IMessage ): boolean {
            if ( this._startupBetValid === undefined ) {
                this._startupBetValid = Zen.DataManager.getValue<boolean>( Zen.Slots.BetData.IS_BET_VALID );
                if ( !this._startupBetValid ) {
                    Zen.Message.post( WinPresentation.Operations.DO_CLEAR_PRESENTATION );
                }
                this.unsubscribe( Zen.Slots.FinancialMessage.VALIDATE_BET );
            }
            return true;
        }

        /**
         * Handler for an on autoplay start message.
         * @param msg The message received.
         */
        private onAutoPlayStart( message: Zen.IMessage ): boolean {
            // TODO: this should be configurable.
            Zen.Message.postPriority( "SpinButton:PrimedToSpin" );
            return true;
        }

        private initializeProgressiveMap(): void {
            if ( this._progressiveMap === undefined ) {
                this._progressiveMap = Zen.Engine.getConfigSetting( "progressiveMap" );
            }
        }

        private onGameStartRound( msg: Zen.IMessage ): boolean {
            let startQueue = new Zen.ActionQueue( "GameStartRound" );

            // Notify free games that it is no longer in refresh state.
            Zen.DataManager.setValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_REFRESH, false );

            // Check for win presentation, and interrupt as needed.
            startQueue.add( new InterruptWinPresentationAction() );

            // If count up is somehow active, wait for it...
            startQueue.add( new AwaitCountUpCompletionActionBuilder() );

            startQueue.add( new Zen.MessagePostAction( Zen.Slots.Messages.START_ROUND_REQUEST, msg.parcel ) );

            startQueue.execute();

            return true;
        }
    }

    Zen.DataManager.registerContainer( new GameDataContainer() );
}
