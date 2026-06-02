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
            Zen.DataManager.setValue( Zen.Slots.BetData.BET_SIZE, bet.betSize );
            Zen.Message.postPriority( BetMessages.BET_UPDATED );
            this._actualBetSize = undefined;
            return true;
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
    }
}