/// <reference path="../../dataTypes/gameplay/gameplayRequest.ts" />
/// <reference path="../../enums/gameplay/requestTypes.ts" />

module Zen.Slots {

    /**
     * A data container which holds data relevant to most slot games.
     */
    export abstract class BaseGameDataContainer<TConfig extends BaseGameDataConfig>
        extends Zen.BaseSubscribable implements Zen.IDataContainer {

        private _freeGamesContainer: Zen.Slots.FreeGamesDataContainer;

        /** Whether the data container's configuration is loaded */
        protected _loaded: boolean = false;

        /** The name of this data container. */
        protected _name: string = "SlotGameDataContainer";

        /** The configuration for this container. TODO: convert these to a dictionary */
        protected _config: TConfig;

        /** The bet size for the current spin action. */
        protected _currentBet: number = 0;

        /** Indicates if a tutorial is allowed via the ruleset. */
        protected _tutorialAvailable: boolean = false;

        /** Indicates if the game is ready. */
        protected _gameReady: boolean = false;

        /** Indicates if the game is playable. */
        protected _gamePlayable: boolean = false;

        /** The current spin information. TODO: store this in the data container. */
        protected _spinInfo: Zen.Slots.SpinInformation;

        /** The anticipation result. */
        protected _anticipationResult: Zen.Dictionary<string[]>;

        /** Indicates if anticipation is showing. TODO: move this to the data container. */
        protected _anticipationShowing: boolean = false;

        /** Array of anticipation types which are currently visible. Expected to be updated by anticipation animation behavior. */
        protected _anticipationsVisible: string[];

        /** Indicates if a response has been recieved. */
        protected _responseReceived: boolean = false;

        /** Indicates if a transition has been skipped. */
        protected _transitionSkipped: boolean = false;

        /** Indicates if currently in a refresh state. */
        protected _isRefresh: boolean = true;

        /** Indicates if the bet is valid. */
        protected _betValid: boolean = true;

        /** TRUE if reels are in motion */
        protected _isSpinning: boolean = false;

        /** The ACTUAL bet size. In cases such as respins, this might not match the server-side settings */
        protected _actualBetSize: number = undefined;

        /** TRUE if current spin conditions are invalid */
        protected _invalidSpinConditions: boolean = false;

        /** Send ACTION_COMPLETE */
        protected _actionCompleteSent: boolean = false;

        /**
         * The name of this data model. This is used by the data manager and should be unique.
         */
        public get name(): string {
            return this._name;
        }

        /**
         * Creates a new instance.
         */
        protected constructor() {
            super();

            // Listen for message to reset the state when a new round begins.
            this.subscribe( GameMessages.RESET_ROUND_STATE, this.onResetRoundState.bind( this ) );

            // Listen for the server response.
            this.subscribe( Zen.ServerMessage.RECEIVED_RESPONSE, this.onServerReceivedResponse.bind( this ) );

            // Bet size updates
            this.subscribe( BetMessages.UPDATE_BET_SIZE, this.onBetSizeUpdated.bind( this ) );
            this.subscribe( Zen.Slots.FinancialMessage.BET_CHANGED, this.onBetChanged.bind( this ) );

            // Bet bounds
            this.subscribe( FinancialMessage.CHECK_BET_BOUNDS, this.onCheckBetBounds.bind( this ) );

            // Spin start/stop
            this.subscribe( ReelMessage.SPIN_START, this.onSpinStart.bind( this ) );
            this.subscribe( ReelMessage.SPIN_STOP, this.onSpinStop.bind( this ) );

            // Gameplay stop
            this.subscribe( GameMessages.SEND_GAMEPLAY_STOP, this.onSendGameplayStop.bind( this ) );

            // New gameplay mechanism to support Titan
            this.subscribe( Zen.Slots.Messages.START_ROUND_REQUEST, this.onStartRoundRequest.bind( this ) );
            this.subscribe( Zen.Slots.GameplayMessage.ON_FEATURE_REFRESH, this.onFeatureRefresh.bind( this ) );
            this.subscribe( Zen.Slots.GameplayMessage.ON_ACTION_DENIED, this.onSpinActionDenied.bind( this ) );

            this.subscribe( Zen.Slots.AutoPlayMessage.START, this.onAutoplayStart.bind( this ) );

            this.subscribe( Zen.Slots.AutoPlayMessage.LIMIT_CHECK_HIT, this.onAutoplayLimitHit.bind( this ) );

            // AntiBet toggle -> immediately update displayed bet to match effective wager
            this.subscribe( "Config.AntiBet.Operations.DO_TOGGLE_TO_ON", this.onAntiBetToggle.bind( this ) );
            this.subscribe( "Config.AntiBet.Operations.DO_TOGGLE_TO_OFF", this.onAntiBetToggle.bind( this ) );

            // Re-apply AntiBet state when initial/base assets are ready
            this.subscribe( "Config.Loading.Notifications.ON_BASE_SECONDARY_LOADED", this.onInitialAssetsReady.bind( this ) );
            const baseInitialAssetSet = ( ( globalThis as any ).Game?.AssetSetNames?.BASE_INITIAL );
            if ( baseInitialAssetSet ) {
                this.subscribe(
                    `${Zen.AssetManager.Messages.AssetSetLoaded}:${baseInitialAssetSet}`,
                    this.onInitialAssetsReady.bind( this )
                );
            }

            // Re-apply AntiBet when base transition completes or console enters real/demo modes (guarded)
            const transitionToBase = ( globalThis as any ).Game?.Transition?.Notifications?.ON_TRANSITION_TO_BASE_COMPLETED;
            if ( transitionToBase ) {
                this.subscribe( transitionToBase, this.onBaseReady.bind( this ) );
            }
            if ( Zen.Console?.ConsoleStateMessage?.CONSOLE_MODE_REAL ) {
                this.subscribe( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_REAL, this.onBaseReady.bind( this ) );
            }
            if ( Zen.Console?.ConsoleStateMessage?.CONSOLE_MODE_DEMO ) {
                this.subscribe( Zen.Console.ConsoleStateMessage.CONSOLE_MODE_DEMO, this.onBaseReady.bind( this ) );
            }

            // Ensure AntiBet value is populated on startup (with retry while bet data loads)
            this.initializeAntiBetValueWithRetry();
        }

        /**
         * Unregisters and destroys the provider
         */
        public destroy(): void {
            this._spinInfo = undefined;
            if ( this._freeGamesContainer !== undefined ) {
                this._freeGamesContainer.destroy();
                this._freeGamesContainer = undefined;
            }

            Zen.DataManager.unregisterContainer( this );
            super.destroy();
        }

        /**
         * Gets a value from the game model.
         * @param propertyName
         */
        public getValue<T>( propertyName: string, data?: any ): T {
            if ( !this._loaded ) {
                if ( !this.load() ) {
                    return undefined;
                }
            }

            let value: any;

            switch ( propertyName ) {

                case GameData.GAME_READY:
                    value = this._gameReady;
                    break;

                case GameData.GAME_PLAYABLE:
                    value = this._gamePlayable;
                    break;

                case GameData.TUTORIAL_AVAILABLE:
                    value = this._tutorialAvailable;
                    break;

                case GameData.CURRENT_BET_SIZE:
                    value = this._currentBet;
                    break;

                case GameData.SPIN_INFO:
                    value = this._spinInfo;
                    break;

                case GameData.ANTICIPATION_RESULT:
                    value = this._anticipationResult;
                    break;

                case GameData.ANTICIPATION_SHOWING:
                    value = this._anticipationShowing;
                    break;

                case GameData.ANTICIPATIONS_VISIBLE:
                    value = this._anticipationsVisible;
                    break;

                case GameData.RESPONSE_RECEIVED:
                    value = this._responseReceived;
                    break;

                case GameData.TRANSITION_SKIPPED:
                    value = this._transitionSkipped;
                    break;
                    break;

                case GameData.CONSOLE_ENABLED_GAME_STATES:
                    value = this._config.consoleEnabledGameStates;
                    break;

                case GameData.SHOULD_ENABLE_CONSOLE:
                    value = this.shouldEnableConsole();
                    break;

                case GameData.BASE_GAME_ROUND_GAME_STATES:
                    value = this._config.baseGameRoundGameStates;
                    break;

                case GameData.IS_BASE_GAME_STATE:
                    value = this.isBaseGameState();
                    break;

                case GameData.NEW_BET_GAME_STATES:
                    value = this._config.newBetGameStates;
                    break;

                case GameData.IS_NEW_BET_STATE:
                    value = this.isNewBetGameState();
                    break;

                case GameData.DO_QUICK_SPIN:
                    value = this.isQuickSpin();
                    break;

                case GameData.DO_TURBO_SPIN:
                    value = this.isTurboSpin();
                    break;

                case GameData.DO_QUICK_STOP:
                    value = this.isQuickStop();
                    break;

                case GameData.DO_QUICK_STOP_OR_QUICK_SPIN:
                    value = this.isQuickStop() || this.isQuickSpin();
                    break;

                case GameData.DO_QUICK_STOP_AND_QUICK_SPIN:
                    value = this.isQuickStop() && this.isQuickSpin();
                    break;

                case GameData.IS_REFRESH:
                    value = this._isRefresh;
                    break;

                case GameData.IS_BET_VALID:
                    value = this._betValid;
                    break;

                case GameData.IS_SPINNING:
                    value = this._isSpinning;
                    break;

                case GameData.ACTUAL_BET_SIZE:
                    if ( this._actualBetSize === undefined ) {
                        value = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
                    } else {
                        value = this._actualBetSize;
                    }
                    break;

                case GameData.INVALID_SPIN_CONDITIONS:
                    value = this._invalidSpinConditions;
                    break;

                case GameData.WIN_MULTIPLE:
                    let actualBetSize = this.getBetSizeForWinMultipleCalculation();
                    let spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
                    value = ( spinResult ? ( spinResult.winAmount / actualBetSize ) : 0 );
                    break;

                case GameData.TOTAL_WIN_MULTIPLE:
                    actualBetSize = this.getBetSizeForWinMultipleCalculation();
                    spinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
                    value = ( spinResult ? ( spinResult.totalWinAmount / actualBetSize ) : 0 );
                    break;

                case GameData.FREE_SPINS_GAME_STATES:
                    value = this._config.freeSpinsGameStates;
                    break;

                case GameData.IS_FREE_SPINS_STATE:
                    value = this.isFreeSpinsState();
                    break;

                case GameData.FREE_SPINS_OPTION_GAME_STATES:
                    value = this._config.freeSpinsOptionGameStates;
                    break;

                case GameData.IS_FREE_SPINS_OPTION_STATE:
                    value = this.isFreeSpinsOptionState();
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
                case GameData.IS_SPINNING:
                case GameData.WIN_MULTIPLE:
                case GameData.TOTAL_WIN_MULTIPLE:
                    throw new Error( this.name + " : cannot set read-only property '" + propertyName + "'" );

                case GameData.GAME_READY:
                    this._gameReady = Boolean( value );
                    break;

                case GameData.GAME_PLAYABLE:
                    this._gamePlayable = Boolean( value );
                    break;

                case GameData.TUTORIAL_AVAILABLE:
                    this._tutorialAvailable = Boolean( value );
                    return true;

                case GameData.CURRENT_BET_SIZE:
                    this._currentBet = Number( value );
                    break;

                case GameData.SPIN_INFO:
                    this._spinInfo = ( value as unknown ) as Zen.Slots.SpinInformation;
                    return true;

                case GameData.ANTICIPATION_RESULT:
                    this._anticipationResult = ( value as unknown as Zen.Dictionary<string[]> );
                    if ( ( this._anticipationResult !== undefined ) && ( Object.keys( this._anticipationResult ).length === 0 ) ) {
                        this._anticipationResult = undefined;
                    }
                    break;

                case GameData.ANTICIPATION_SHOWING:
                    this._anticipationShowing = Boolean( value );
                    break;

                case GameData.ANTICIPATIONS_VISIBLE:
                    this._anticipationsVisible = value as unknown as string[];
                    break;

                case GameData.RESPONSE_RECEIVED:
                    this._responseReceived = Boolean( value );
                    return true;

                case GameData.TRANSITION_SKIPPED:
                    this._transitionSkipped = Boolean( value );
                    return true;

                case GameData.IS_REFRESH:
                    this._isRefresh = Boolean( value );
                    return true;

                case GameData.ACTUAL_BET_SIZE:
                    this._actualBetSize = ( ( value !== undefined ) ? Number( value ) : undefined );
                    break;

                case GameData.INVALID_SPIN_CONDITIONS:
                    this._invalidSpinConditions = Boolean( value );
                    return true;
            }

            return undefined;
        }

        /**
         * Called when gameData.json is loaded. Should be implemented by subclass.
         * @param jsonConfiguration The JSON configration from gameData.json.
         */
        public abstract onGameDataConfigLoaded( jsonConfiguration: any ): void;

        /**
         * Handles Zen.Slots.SlotGameData.RESPONSE_RECEIVED.
         * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
         */
        protected onServerReceivedResponse( message: IMessage ): boolean {

            let request = message.parcel as Zen.PacketRequestParcel;
            // zenDiagnostics.info( "Response received: " + request.requestType );

            // If the request type is progressive, ignore it here and boot out.
            if ( request.requestType === Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO ) {
                return true;
            }

            this._actionCompleteSent = false;

            // Update the flag to indicate a response was received.
            Zen.DataManager.setValue<boolean>( Zen.Slots.GameData.RESPONSE_RECEIVED, true );
            return true;
        }

        /**
         * Called when gameData.json is loaded.
         */
        protected load(): boolean {
            if ( this._loaded ) {
                return true;
            }

            // Load up the configuration, since it should be available at this point.
            let json: any = Zen.AssetManager.getAssetData( "gameData.json" );
            if ( Utilities.exists( json ) ) {
                this.onGameDataConfigLoaded( json );
            } else {
                return false;
            }

            this._loaded = true;

            // Also stand up the freegames container since it will also be available now.
            // TODO: This should probably be done on its own elsewhere at some point.
            this._freeGamesContainer = new Zen.Slots.FreeGamesDataContainer();

            // Subscribe to free games messages to detect when free games (offers) state changes
            // Note: Free games (offers) are different from free spins (gameplay feature)
            this.subscribe( Zen.Slots.FreeGamesMessage.SET_CURRENT_GAME, this.onFreeGamesStateChanged.bind( this ) );
            this.subscribe( Zen.Slots.FreeGamesMessage.REMOVE_OFFER, this.onFreeGamesStateChanged.bind( this ) );

            // Don't post messages here - UI components aren't ready yet
            // Messages will be posted in onBaseReady() and when bet is assigned

            // Ensure AntiBet value text initializes after configuration is loaded (in case constructor ran before bets were ready).
            this.initializeAntiBetValueWithRetry();

            return true;
        }

        /**
         * Reset the round state. Can be overriden by child classes
         */
        protected resetRoundState(): void {
            this._responseReceived = false;
            this._anticipationShowing = false;
            this._anticipationsVisible = undefined;
        }

        /**
         * Method called on SPIN_START
         */
        protected doSpinStart(): void {
        }

        /**
         * Method called on SPIN_STOP
         */
        protected doSpinStop(): void {
        }

        /**
         * Message received when it's OK to actually start autoplay
         * @param msg The message received. Parcel is the number of spins.
         */
        protected onAutoplayStart( msg: Zen.IMessage ): boolean {
            Zen.Message.postPriority( Zen.Slots.Messages.AUTOPLAY_SPIN_INFO, new Zen.Slots.AutoPlaySpinInfo( msg.parcel, 0 ) );
            Zen.Message.postPriority( Zen.Slots.Messages.GAME_START_ROUND );
            return true;
        }

        /**
         * When initial/base assets finish loading, re-apply AntiBet state for UI readiness.
         */
        private onInitialAssetsReady( msg: Zen.IMessage ): boolean {
            this.initializeAntiBetValueWithRetry();
            return true;
        }

        /**
         * When base view/console is ready, re-apply AntiBet state.
         */
        private onBaseReady( msg: Zen.IMessage ): boolean {
            // Now UI components should be ready - update free games visibility
            this.updateFreeGamesVisibility();
            this.initializeAntiBetValueWithRetry();
            return true;
        }

        /**
         * Message received on round start. Checks the CasinoSystemAdapter to see if the spin can proceed
         * @param msg The message received. There should not be a parcel.
         */
        protected onStartRoundRequest( msg: Zen.IMessage ): boolean {

            let parcel = new Zen.Slots.GameplayRequest();

            Zen.DataManager.setValue<boolean>( Zen.Slots.GameData.INVALID_SPIN_CONDITIONS, false );

            parcel.currentOffer = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            parcel.requestType = (
                Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_NEW_BET_STATE ) ?
                    RequestType.SPIN : RequestType.FREE_SPIN
            );

            if ( !parcel.isWagered ) {
                parcel.wager = 0;
            } else {
                parcel.wager = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            }

            // Check if user has enough balance
            const balance: number = Zen.DataManager.getValue<number>( Zen.Slots.FinancialData.BALANCE );
            if ( ( parcel.wager > 0 ) && ( parcel.wager > balance ) ) {
                this.setInvalidSpinCondition();

                zenDiagnostics.debug(
                    `%cINSUFFICIENT FUNDS! Balance:${ balance }, Bet:${ parcel.wager }`,
                    "color:#ff0000;font-weight:bold;background:rgba(0,0,0,0.8);" );

                Zen.Message.postPriority( Zen.ClientServiceMessage.INSUFFICIENT_FUNDS_ERROR );
                return true;
            }

            // Proceed with action
            Zen.Message.postPriority( Zen.Slots.GameplayMessage.REQUEST_ACTION, parcel );
            return true;
        }

        /**
         * Message received when game refreshes into a feature. Sets the GameStatusAPI game state
         * @param msg The message received. The parcel contains the feature name.
         */
        protected onFeatureRefresh( msg: Zen.IMessage ): boolean {

            let parcel = new Zen.Slots.GameplayRequest();

            parcel.currentOffer = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            parcel.requestType = RequestType.FEATURE_REFRESH;
            parcel.wager = 0;

            Zen.Message.postPriority( Zen.Slots.GameplayMessage.REQUEST_ACTION, parcel );

            if ( msg.parcel !== undefined ) {
                Zen.Message.postPriority( Zen.Slots.GameplayMessage.FEATURE_STARTED, msg.parcel );
            }

            // Refresh should also refresh AntiBet display to avoid empty text on resume
            this.updateAntiBetValueDisplay();

            return true;
        }

        /**
         * Handler for ON_ACTION_DENIED message
         * @param msg 
         * @returns 
         */
        protected onSpinActionDenied( msg: Zen.IMessage ): boolean {
            this.setInvalidSpinCondition();
            return true;
        }

        /**
         * Set the "invalid spin condition" state and run related actions (stop autoplay, enable spin button, etc.)
         */
        protected setInvalidSpinCondition(): void {
            Zen.DataManager.setValue<boolean>( Zen.Slots.GameData.INVALID_SPIN_CONDITIONS, true );

            const actionQueue = new Zen.ActionQueue( "InvalidSpinConditions" );

            // Establish listener for autoplay stop
            const stopListener = new Zen.MessageListener( Zen.Slots.AutoPlayMessage.STOP );
            actionQueue.add( new Zen.MessageListenerStartAction( stopListener ) );

            // Stop AutoPlay if currently active.  Post non-priority to account for startRound executing as a result of Start AutoPlay
            // This fixes a race condition where some handlers will process Start AutoPlay after Stop AutoPlay
            actionQueue.add( new Zen.MessagePostAction( Zen.Slots.AutoPlayMessage.STOP ) );

            // Wait for the message to actually post before proceeding through the action queue
            actionQueue.add( new Zen.MessageListenerWaitAction( stopListener ) );

            // SPIN BUTTON: Reset the spin button to ready for input before booting out.
            actionQueue.add( new Zen.Console.SpinButtonReadyForInputAction() );

            // Make sure the console is not locked.
            const allowedStates: string[] = Zen.DataManager.getValue<string[]>( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            actionQueue.add( new Zen.Console.EnableConsoleControlsAction( allowedStates ) );

            actionQueue.execute();
        }

        /**
         * Determine the correct bet size for calculation a win multiple given the state of game features.
         * @returns A bet size value.
         */
        protected getBetSizeForWinMultipleCalculation(): number {
            const actualBetSize = Zen.DataManager.getValue<number>( GameData.ACTUAL_BET_SIZE );
            if ( actualBetSize > 0 ) {

                // Use the "actual bet size" if it's nonzero.  For cases like respins, the "bet size" will
                // be the original wager, and the "actual bet size" will be the respin wager.  The "actual bet size"
                // should be used to calculate the win multiple in this case.
                return actualBetSize;
            } else {

                // In Free Spins, the "actual bet size" will be 0, so the "bet size" (the triggering wager) should
                // be used instead to calculate the win multiple.
                return Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            }
        }

        /**
         * Message handler when the autoplay system reports a limit has been hit
         * @param message The message received. Parcel contains the conditions by which the limit was hit.
         */
        private onAutoplayLimitHit( message: Zen.IMessage ): boolean {
            const cancelData = message.parcel;

            zenDiagnostics.debug( "Autoplay is not continuing due to a limit check.", cancelData );

            // If there's a message, show autoplay stopped dialog
            if ( !StringUtilities.isNullOrEmpty( cancelData?.message ) ) {
                Zen.Message.postPriority( Zen.AutoPlayDialog.DIALOG_AUTOPLAY_STOPPED, { Label: cancelData.message } );
            }

            return true;
        }

        private onBetSizeUpdated( msg: Zen.IMessage ): boolean {
            let bet: Zen.Slots.IBetData = msg.parcel as Zen.Slots.IBetData;

            //Zen.Diagnostics.log( `[antibet] onBetSizeUpdated incoming betSize=${ bet?.betSize } coin=${ bet?.coinSize } coins=${ bet?.numCoins }` );

            Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, bet.betSize );
            Zen.Message.postPriority( BetMessages.BET_UPDATED );

            // Update free games visibility when bet is assigned (UI should be ready by now)
            this.updateFreeGamesVisibility();

            this.applyAntiBetState( bet.betSize );
            this._actualBetSize = undefined;
            this.logBetChangeInternal( bet );

            return true;
        }

        private onBetChanged( msg: Zen.IMessage ): boolean {
            const bet = msg.parcel as Zen.Slots.IBetData;
            //Zen.Diagnostics.log( `[antibet] onBetChanged incoming betSize=${ bet?.betSize } coin=${ bet?.coinSize } coins=${ bet?.numCoins }` );
            if ( Utilities.exists( bet?.betSize ) ) {
                // Update free games visibility when bet changes (UI should be ready by now)
                this.updateFreeGamesVisibility();
                this.applyAntiBetState( bet.betSize );
                this.logBetChangeInternal( bet );
            }
            return true;
        }

        private logBetChangeInternal( bet: Zen.Slots.IBetData ): void {
            const MULTIPLIER = 5;
            const MAX_ANTE_BET_CURRENCY = 20;

            const isAntiOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;
            const currentCurrency = bet.betSize / 100; // may already include anti multiplier
            const baseCurrency = isAntiOn ? ( currentCurrency / MULTIPLIER ) : currentCurrency;
            const effectiveCurrency = isAntiOn ? ( baseCurrency * MULTIPLIER ) : currentCurrency;
            const buttonAllowedOffState = ( baseCurrency * MULTIPLIER ) <= MAX_ANTE_BET_CURRENCY;
            //const logMsg = `[antibet] betChange base=${ baseCurrency.toFixed( 2 ) } effective=${ effectiveCurrency.toFixed( 2 ) } antiOn=${ isAntiOn } buttonAllowedWhenOff=${ buttonAllowedOffState } multiplier=${ MULTIPLIER } max=${ MAX_ANTE_BET_CURRENCY } betSize=${ bet.betSize }`;
        }

        private onResetRoundState( msg: Zen.IMessage ): boolean {
            this.resetRoundState();
            return true;
        }

        private shouldEnableConsole(): boolean {
            let state: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.consoleEnabledGameStates.indexOf( state ) !== -1;
        }

        private isBaseGameState(): boolean {
            let state: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.baseGameRoundGameStates.indexOf( state ) !== -1;
        }

        private isNewBetGameState(): boolean {
            let state: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.newBetGameStates.indexOf( state ) !== -1;
        }

        private isFreeSpinsState(): boolean {
            let state: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.freeSpinsGameStates.indexOf( state ) !== -1;
        }

        private isFreeSpinsOptionState(): boolean {
            let state: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.freeSpinsOptionGameStates.indexOf( state ) !== -1;
        }

        private isQuickSpin(): boolean {
            return this.isQuickSpinEnabled() || this.isTurboSpin();
        }

        private isQuickSpinEnabled(): boolean {
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const quickSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            return quickSpinAllowed && quickSpinEnabled;
        }

        private isTurboSpin(): boolean {
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
            return quickSpinAllowed && turboSpinEnabled;
        }

        private isQuickStop(): boolean {
            const quickStopAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_STOP_AVAILABLE );
            const quickStopRequested: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SymbolsData.QUICK_STOP_REQUESTED );
            return quickStopAllowed && quickStopRequested;
        }

        private onCheckBetBounds( message: Zen.IMessage ): boolean {
            let gameState: string;
            if ( Utilities.exists( message.parcel ) ) {
                gameState = String( message.parcel );
            } else {
                gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            }
            if ( ( this._config.betBoundsCheckGameStates === undefined ) || ( this._config.betBoundsCheckGameStates.indexOf( gameState ) >= 0 ) ) {
                let offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
                if ( offerId === undefined ) {
                    if ( !Zen.DataManager.getValue<boolean>( Zen.Slots.BetData.IS_BET_VALID ) ) {
                        Zen.Message.postPriority( Zen.Slots.FinancialMessage.VALIDATE_BET );
                        Zen.Message.postPriority( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: 0 } );
                        this._betValid = false;

                        Zen.Message.post(
                            Zen.ClientServiceMessage.SHOW_SERVER_DIALOG,
                            Zen.LocalizationManager.getString( "Window_Dialogue_Lbl_InvalidSettings" ) );
                    } else {
                        let currentBet: Zen.Slots.IBetData = Zen.DataManager.getValue( Zen.Slots.BetData.CURRENT_BET );
                        let betValues: Zen.Slots.IBetData[] = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
                        for ( let value of betValues ) {
                            if ( value.betSize === currentBet.betSize ) {
                                if ( ( value.coinSize !== currentBet.coinSize ) || ( value.numCoins !== currentBet.numCoins ) ) {
                                    Zen.DataManager.setValue( Zen.Slots.BetData.CURRENT_BET, value );
                                }
                                break;
                            }
                        }
                    }
                }
            }

            return true;
        }

        private onSpinStart( message: Zen.IMessage ): boolean {
            this._isSpinning = true;
            this.doSpinStart();
            return true;
        }

        private onSpinStop( message: Zen.IMessage ): boolean {
            this._isSpinning = false;
            this.doSpinStop();
            return false;
        }

        private onSendGameplayStop( message: Zen.IMessage ): boolean {
            if ( !this._actionCompleteSent ) {

                let totalWinAmount = ( message.parcel as number );
                if ( isNaN( totalWinAmount ) ) {
                    let spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
                    totalWinAmount = spinResult?.totalWinAmount ?? 0;
                }

                const context: any = {
                    wagerComplete: true,
                    totalWinAmount
                };

                Zen.Message.postPriority( Zen.Slots.GameplayMessage.ACTION_COMPLETE, context );
                this._actionCompleteSent = true;
            }
            return true;
        }

        /**
         * When AntiBet is toggled, immediately align the client bet state (display/balance)
         * to the effective wager without waiting for the next spin request.
         */
        private onAntiBetToggle( msg: Zen.IMessage ): boolean {
            const isOn = msg.code === "Config.AntiBet.Operations.DO_TOGGLE_TO_ON";

            // Prevent bet changes during free games (free games offer is active)
            // Check if there's an active free games offer using FreeGamesUtilities
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            if ( currentOffer !== undefined ) {
                Zen.Diagnostics.warn( "[AntiBet] Cannot toggle AntiBet during free games offer" );
                return false;
            }

            const currentBet = Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET );
            const betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
            if ( !Utilities.exists( currentBet ) || !Utilities.exists( betValues ) || betValues.length === 0 ) {
                return false;
            }

            const currency = currentBet.betSize / 100; // bet sizes stored in cents (may already include anti multiplier)
            let targetCurrency = currency;

            //Zen.Diagnostics.log( `[antibet] toggle msg=${ msg.code } base=${ currency.toFixed( 2 ) } betSize=${ currentBet.betSize }` );

            // Set ANTIBET_MODE first so that getBetValues() will return unfiltered bets
            if ( isOn ) {
                Zen.DataManager.setValue( Game.General.Data.ANTIBET_MODE, 1 );
                Zen.DataManager.setValue( "Game.General.Data.HAS_ANTE_BET", true );
            } else {
                Zen.DataManager.setValue( Game.General.Data.ANTIBET_MODE, 0 );
                Zen.DataManager.setValue( "Game.General.Data.HAS_ANTE_BET", false );
            }

            if ( isOn ) {
                // Calculate target currency (base * 5)
                // When AntiBet is ON, we use unfiltered bets which include values like 12.5
                // So 2.5 * 5 = 12.5 is valid (exists in unfiltered bets as 5 numCoins * 25 chipSize)
                targetCurrency = currency * 5;
            } else {
                // Attempt to revert to the base bet used before AntiBet (divide by 5)
                targetCurrency = currency / 5;
            }

            const targetBet = Math.round( targetCurrency * 100 );
            let match: Zen.Slots.IBetData = undefined;
            
            // When AntiBet is ON, we need unfiltered bets (which include values like 12.5)
            // After setting ANTIBET_MODE, BET_VALUES should now return unfiltered bets via ASFTranslator.getBetValues()
            let searchBetValues: Zen.Slots.IBetData[] = betValues;
            if ( isOn ) {
                // Read BET_VALUES after setting ANTIBET_MODE - ASFTranslator.getBetValues() checks ANTIBET_MODE and returns unfiltered bets
                const refreshedBetValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
                if ( Array.isArray( refreshedBetValues ) && refreshedBetValues.length > 0 ) {
                    searchBetValues = refreshedBetValues;
                    Zen.Diagnostics.log( `[AntiBet] Using BET_VALUES (should be unfiltered): ${searchBetValues.length} bets, target=${targetBet} (${targetCurrency}), available: ${searchBetValues.map( b => b.betSize / 100 ).join( ', ' )}` );
                } else {
                    // Fallback: Try to access unfiltered bets directly from ASFClient
                    let betSettings: any = undefined;
                    try {
                        const ASFClient = ( globalThis as any ).ASFClient;
                        const ASFCollection = ( globalThis as any ).ASFCollection;
                        if ( ASFClient && ASFCollection ) {
                            betSettings = ASFClient.getContainer( ASFCollection.BET_SETTINGS );
                        }
                    } catch ( e1 ) {
                        try {
                            const ZenNS = ( globalThis as any ).Zen;
                            if ( ZenNS && ZenNS.GameServiceAdapter ) {
                                const ASFClient = ZenNS.GameServiceAdapter.ASFClient;
                                const ASFCollection = ZenNS.GameServiceAdapter.ASFCollection;
                                if ( ASFClient && ASFCollection ) {
                                    betSettings = ASFClient.getContainer( ASFCollection.BET_SETTINGS );
                                }
                            }
                        } catch ( e2 ) {
                            Zen.Diagnostics.warn( "[AntiBet] Could not access ASFClient", e1, e2 );
                        }
                    }
                    
                    if ( betSettings && betSettings.betValuesUnfiltered && betSettings.betValuesUnfiltered.length > 0 ) {
                        // Convert ASFBet to IBetData format
                        searchBetValues = betSettings.betValuesUnfiltered.map( ( asfBet: any ) => {
                            return {
                                betSize: asfBet.betSize,
                                coinSize: asfBet.coinSize,
                                numCoins: asfBet.numCoins,
                                sideBet: currentBet.sideBet || 0,
                                paylines: asfBet.paylines || currentBet.paylines
                            } as Zen.Slots.IBetData;
                        } );
                        searchBetValues.sort( ( a, b ) => a.betSize - b.betSize );
                        Zen.Diagnostics.log( `[AntiBet] Using unfiltered bets from ASFClient: ${searchBetValues.length} bets, target=${targetBet} (${targetCurrency})` );
                    } else {
                        Zen.Diagnostics.warn( `[AntiBet] Could not get unfiltered bets. Using filtered bets: ${searchBetValues.length}. This will cause issues with bets like 12.5.` );
                    }
                }
            }
            
            // Find exact match - all bets have valid 5x values, so exact match should always exist
            for ( let i = 0; i < searchBetValues.length; i++ ) {
                if ( searchBetValues[i].betSize === targetBet ) {
                    match = searchBetValues[i];
                    break;
                }
            }

            if ( !Utilities.exists( match ) ) {
                // Log for debugging - exact match should always exist since all bets have valid 5x
                Zen.Diagnostics.warn( `[AntiBet] No exact match found for targetBet=${targetBet} (${targetCurrency}) in searchBetValues (length=${searchBetValues.length})` );
                if ( searchBetValues.length > 0 ) {
                    Zen.Diagnostics.warn( `[AntiBet] Available bets: ${searchBetValues.map( b => b.betSize / 100 ).join( ', ' )}` );
                }
                return false;
            }

            Zen.DataManager.setValue( Zen.Slots.BetData.CURRENT_BET, match );
            Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, match.betSize );
            Zen.Message.postPriority( BetMessages.BET_UPDATED );
            this.applyAntiBetState( match.betSize );
            return true;
        }

        /**
         * Compute and broadcast the AntiBet display value so the UI never shows an empty field.
         * Display is always base bet * multiplier (5), even when AntiBet is ON.
         */
        /**
         * Attempt to update the AntiBet display. Returns true if a value was posted, false if bet data is not yet available.
         */
        private updateAntiBetValueDisplay(): boolean {
            // Check if free games are active - if so, show "FREE" in value container (like console bet value)
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            const offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            const isInFreeGames = currentOffer !== undefined || ( offerId !== undefined && offerId !== "" );
            
            if ( isInFreeGames ) {
                // Show "FREE" in the value container when free games are active
                Zen.Message.postPriority( "Game.AntiBet.Notifications.UPDATE_ANTIBET_VALUE", { text: "FREE" } );
                Zen.Message.postPriority( "Game.AntiBet.Notifications.FREE_GAMES_ACTIVE" );
                return true;
            } else {
                // Post message that free games are not active
                Zen.Message.postPriority( "Game.AntiBet.Notifications.FREE_GAMES_INACTIVE" );
            }

            const MULTIPLIER = 5;

            const betSize = this.resolveBetSizeForAntiBet();
            if ( !Utilities.exists( betSize ) ) {
                return false;
            }

            const isAntiOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;

            // Mirror server-side AntiBet mapping (2.5 -> 10 clamp, 5x otherwise) using the same helper as ASF.
            const displayValue = this.getAnteBetDisplayCurrency( betSize, isAntiOn );
            const text = Zen.CurrencyManager.formatCurrency( displayValue * 100, false );

            Zen.Message.postPriority( "Game.AntiBet.Notifications.UPDATE_ANTIBET_VALUE", { text } );
            return true;
        }

        /**
         * Apply AntiBet state once bet data is available; triggered on init and asset-load events.
         */
        private initializeAntiBetValueWithRetry(): void {
            const betSize = this.resolveBetSizeForAntiBet();
            if ( Utilities.exists( betSize ) ) {
                this.applyAntiBetState( betSize );
            }
        }

        /**
         * Compute AntiBet display currency - always shows the bet that will be placed when AntiBet is turned ON.
         * Calculates baseCurrency * 5, then floors down to the nearest valid bet if needed.
         * Example: bet=7.5, 7.5*5=37.5 (doesn't exist), floors down to 30
         * Always returns the same value regardless of whether AntiBet is ON or OFF.
         */
        private getAnteBetDisplayCurrency( betSize: number, isAntiOn: boolean ): number {
            const MULTIPLIER = 5;
            const currency = betSize / 100;
            
            // Always calculate from base currency (what bet will be when AntiBet is turned ON)
            const baseCurrency = isAntiOn ? ( currency / MULTIPLIER ) : currency;
            const targetCurrency = baseCurrency * MULTIPLIER; // What bet would be placed
            
            // To find the closest valid bet, we need unfiltered bet values
            // Temporarily set AntiBet ON to get unfiltered bets, then restore state
            const originalAntiBetState = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE );
            let betValues: Zen.Slots.IBetData[] = undefined;
            
            try {
                // Temporarily set AntiBet ON to get unfiltered bet values
                Zen.DataManager.setValue( Game.General.Data.ANTIBET_MODE, 1 );
                betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
            } finally {
                // Restore original AntiBet state
                Zen.DataManager.setValue( Game.General.Data.ANTIBET_MODE, originalAntiBetState );
            }
            
            if ( !Array.isArray( betValues ) || betValues.length === 0 ) {
                // Fallback: use simple calculation if bet values not available
                if ( Math.abs( baseCurrency - 2.5 ) < 1e-6 ) {
                    return 10;
                }
                return targetCurrency;
            }
            
            // Convert target to cents for comparison
            const targetBetCents = Math.round( targetCurrency * 100 );
            
            // Find closest valid bet <= targetBetCents (floor down)
            // Example: 7.5 * 5 = 37.5 cents, floors down to 30 cents (30 is valid bet)
            let closestBet: Zen.Slots.IBetData = undefined;
            for ( let i = betValues.length - 1; i >= 0; i-- ) {
                if ( betValues[i].betSize <= targetBetCents ) {
                    closestBet = betValues[i];
                    break;
                }
            }
            
            // If no valid bet found, use the smallest available bet
            if ( !Utilities.exists( closestBet ) ) {
                closestBet = betValues[0];
            }
            
            // Return the currency value of the closest valid bet
            // This will be the same whether AntiBet is ON or OFF
            return closestBet.betSize / 100;
        }

        /**
         * Updates free games visibility based on current state
         * Note: This checks for FREE GAMES (offers), not FREE SPINS (gameplay feature)
         */
        private updateFreeGamesVisibility(): void {
            // Only check for free games offers, not free spins gameplay state
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            const offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            
            // Free games are active if there's a current offer or an offer ID is set
            const isInFreeGames = currentOffer !== undefined || ( offerId !== undefined && offerId !== "" );
            
            if ( isInFreeGames ) {
                Zen.Message.postPriority( "Game.AntiBet.Notifications.FREE_GAMES_ACTIVE" );
            } else {
                Zen.Message.postPriority( "Game.AntiBet.Notifications.FREE_GAMES_INACTIVE" );
            }
        }


        /**
         * Handler for free games state changes - updates AntiBet button state and display
         */
        private onFreeGamesStateChanged( msg: Zen.IMessage ): boolean {
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            
            // If free games are active, force AntiBet OFF
            if ( currentOffer !== undefined ) {
                const isAntiOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;
                if ( isAntiOn ) {
                    // Force AntiBet OFF when free games become active
                    Zen.DataManager.setValue( Game.General.Data.ANTIBET_MODE, 0 );
                    Zen.DataManager.setValue( "Game.General.Data.HAS_ANTE_BET", false );
                    Zen.Message.postPriority( "Config.AntiBet.Operations.DO_TOGGLE_TO_OFF" );
                }
            }
            
            // Update visibility and display
            this.updateFreeGamesVisibility();
            this.updateAntiBetValueDisplay();
            return true;
        }

        /**
         * Resolve bet size for AntiBet using current bet, BetData.BET_SIZE, or first BET_VALUES.
         */
        private resolveBetSizeForAntiBet(): number | undefined {
            const bet = Zen.DataManager.getValue<Zen.Slots.IBetData>( Zen.Slots.BetData.CURRENT_BET );
            let betSize = bet?.betSize;

            if ( !Utilities.exists( betSize ) ) {
                betSize = Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE );
            }

            if ( !Utilities.exists( betSize ) ) {
                const betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
                if ( Array.isArray( betValues ) && betValues.length > 0 ) {
                    betSize = betValues[0].betSize;
                }
            }

            return betSize;
        }

        /**
         * Return max bet currency from presets (top of BET_VALUES), or undefined if unavailable.
         */
        private getMaxBetCurrencyFromPresets(): number | undefined {
            const betValues = Zen.DataManager.getValue<Zen.Slots.IBetData[]>( Zen.Slots.BetData.BET_VALUES );
            if ( Array.isArray( betValues ) && betValues.length > 0 ) {
                const top = betValues[betValues.length - 1];
                if ( Utilities.exists( top?.betSize ) ) {
                    return top.betSize / 100;
                }
            }
            return undefined;
        }

        /**
         * Returns true if AntiBet is allowed for the given bet size and mode.
         * Always returns true - button is always enabled to allow requests regardless of bet size.
         */
        private isAntiBetAllowedForBet( betSize: number, isAntiOn: boolean, maxCurrency?: number ): boolean {
            // Always allow - button should always be enabled so users can make requests
            return true;
        }

        /**
         * Unified entry point to resolve bet, apply cap/block, and update display.
         */
        private applyAntiBetState( betSizeOverride?: number ): void {
            // Check free games state first and update visibility
            this.updateAntiBetValueDisplay();

            let betSize = betSizeOverride;
            if ( !Utilities.exists( betSize ) ) {
                betSize = this.resolveBetSizeForAntiBet();
            }

            const isAntiOn = Zen.DataManager.getValue<number>( Game.General.Data.ANTIBET_MODE ) === 1;

            // Always allow button - don't block based on bet size
            // Users should be able to make requests regardless of bet size
            if ( !Utilities.exists( betSize ) ) {
                // Still need betSize for display calculation
                return;
            }

            // If free games are active, don't update the bet value display (it's hidden anyway)
            const currentOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();
            if ( currentOffer !== undefined ) {
                // Free games are active - visibility already handled by updateAntiBetValueDisplay
                return;
            }

            const currency = betSize / 100;
            const baseCurrency = isAntiOn ? ( currency / 5 ) : currency;

            // Always post BUTTON_ALLOWED - button should always be enabled
            Zen.Message.postPriority( "Game.AntiBet.Notifications.BUTTON_ALLOWED" );

            const displayValue = this.getAnteBetDisplayCurrency( betSize, isAntiOn );
            Zen.Message.postPriority( "Game.AntiBet.Notifications.UPDATE_ANTIBET_VALUE", { text: Zen.CurrencyManager.formatCurrency( displayValue * 100, false ) } );
        }
    }
}