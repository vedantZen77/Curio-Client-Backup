/// <reference path="../../messages/winPresentation/winPresentationMessages.ts" />
/// <reference path="../../enums/winPresentation/winPresentationData.ts" />
/// <reference path="../../enums/winPresentation/winPresentationInterrupt.ts" />

module Zen.Slots {

    /**
     * A data container which holds data relevant to most slot games.
     */
    export abstract class BaseWinPresentationContainer<TConfig extends BaseWinPresentationConfig>
        extends Zen.BaseSubscribable implements Zen.IDataContainer {

        /** Whether the data container's configuration is loaded */
        protected _loaded: boolean = false;

        /** The name of this data container. */
        protected _name: string = "SlotWinPresentationContainer";

        /** The configuration for this container. TODO: convert these to a dictionary */
        protected _config: TConfig;

        /** TRUE if win presentation is currently active */
        protected _isActive: boolean = false;

        /** TRUE if win presentation count up is currently active */
        protected _isCountUpActive: boolean = false;

        /** The current win presentation phase */
        protected _winPresentationPhase: string;

        /** Indicates if the win presentation was interrupted and how. */
        protected _winPresentationInterrupt: string;

        /** The current running win. */
        protected _runningWin: number = 0;

        /** The current running win. */
        protected _runningTotalWin: number = 0;

        /** TRUE if this is a cascading reel game. Read-only value provided by service config */
        protected _isCascadingReels: boolean = false;

        /** TRUE if this game has a progressive jackpot. Read-only value provided by service config */
        protected _hasProgressive: boolean = false;

        /** Win amount that has been shown so far. This is mainly used by cascade games that can update the win amount more than once */
        protected _shownWinAmount: number = 0;

        /** TRUE when the player released the key during the big win grace period; big win stays until spin or click */
        protected _bigWinGracePeriodReleased: boolean = false;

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

            // Bet size updates
            this.subscribe( BetMessages.UPDATE_BET_SIZE, this.onBetChanged.bind( this ) );
            this.subscribe( FinancialMessage.BET_CHANGED, this.onBetChanged.bind( this ) );

            // User interrupt actions
            this.subscribe( WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT, this.onUserInterrupt.bind( this ) );

            // Count up monitor
            this.subscribe( WinPresentationMessage.COUNT_UP_START, this.onCountupStarted.bind( this ) );
            this.subscribe( WinPresentationMessage.COUNT_UP_COMPLETE, this.onCountupComplete.bind( this ) );

            // Update the win amount
            this.subscribe( WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN, this.onUpdateWinAmount.bind( this ) );
            this.subscribe( WinPresentationMessage.WIN_PRESENTATION_INCREMENT_WIN, this.onIncrementWinAmount.bind( this ) );
        }

        /**
         * Unregisters and destroys the provider
         */
        public destroy(): void {
            super.destroy();
            Zen.DataManager.unregisterContainer( this );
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

                case WinPresentationData.RUNNING_WIN:
                    value = this._runningWin;
                    break;

                case WinPresentationData.RUNNING_TOTAL_WIN:
                    value = this._runningTotalWin;
                    break;

                case WinPresentationData.WIN_PRESENTATION_PHASE:
                    value = this._winPresentationPhase;
                    break;

                case WinPresentationData.WIN_PRESENTATION_INTERRUPT:
                    value = this._winPresentationInterrupt;
                    break;

                case WinPresentationData.WIN_PRESENTATION_ACTIVE:
                    value = this._isActive;
                    break;

                case WinPresentationData.COUNT_UP_ACTIVE:
                    value = this._isCountUpActive;
                    break;

                case WinPresentationData.WIN_PRESENTATION_CONFIG:
                    value = this._config;
                    break;

                case WinPresentationData.WIN_AMOUNT_SHOWN:
                    value = this._shownWinAmount;
                    break;

                case WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED:
                    value = this._bigWinGracePeriodReleased;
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

                case WinPresentationData.RUNNING_WIN:
                    this._runningWin = Number( value );
                    break;

                case WinPresentationData.RUNNING_TOTAL_WIN:
                    this._runningTotalWin = Number( value );
                    break;

                case WinPresentationData.WIN_PRESENTATION_PHASE:
                    this._winPresentationPhase = ( Utilities.exists( value ) ? String( value ) : undefined );
                    break;

                case WinPresentationData.WIN_PRESENTATION_INTERRUPT:
                    this._winPresentationInterrupt = ( Utilities.exists( value ) ? String( value ) : undefined );
                    break;

                case WinPresentationData.COUNT_UP_ACTIVE:
                    this._isCountUpActive = Boolean( value );
                    break;

                case WinPresentationData.WIN_AMOUNT_SHOWN:
                    this._shownWinAmount = Number( value );
                    break;

                case WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED:
                    this._bigWinGracePeriodReleased = Boolean( value );
                    break;

                /* DEBUG_START */
                case WinPresentationData.WIN_PRESENTATION_ACTIVE:
                case WinPresentationData.COUNT_UP_ACTIVE:
                case WinPresentationData.WIN_PRESENTATION_CONFIG:
                    throw new Error( "BaseWinPresentationContainer: '" + propertyName + "' is read only" );
                /* DEBUG_END */
            }

            return undefined;
        }

        /**
         * Called when gameData.json is loaded. Should be implemented by subclass.
         * @param jsonConfiguration The JSON configration from gameData.json.
         */
        public abstract onGameDataConfigLoaded( jsonConfiguration: any ): void;

        /**
         * Called when gameData.json is loaded.
         */
        protected load(): boolean {
            if ( !this._loaded ) {

                // Load up the configuration, since it should be available at this point.
                let json: any = Zen.AssetManager.getAssetData( "gameData.json" );
                if ( Utilities.exists( json ) ) {
                    this.onGameDataConfigLoaded( json.winPresentation );
                    this._loaded = true;

                    // Win presentation start and stop
                    this.subscribe( this._config.onWinPresentationStartMessage, this.onWinPresentationStart.bind( this ) );
                    this.subscribe( this._config.onWinPresentationEndMessage, this.onWinPresentationEnd.bind( this ) );

                    this._isCascadingReels = ( Zen.DataManager.getValue<boolean>( Zen.Slots.GameServiceData.FEATURE_INFO, "cascadingReels" ) === true );
                    this._hasProgressive = ( Zen.DataManager.getValue<boolean>( Zen.Slots.GameServiceData.FEATURE_INFO, "hasProgressive" ) === true );
                }
            }

            return this._loaded;
        }

        /**
         * Send messages on count up complete
         * @param spinResult The spin result
         */
        protected sendCountUpCompleteMessages( spinResult: ISpinResult ): void {
            Zen.Message.postPackages( this._config.countUpCompleteMessages, spinResult );
        }

        /**
         * Reset the round state. Can be overriden by child classes
         */
        protected resetRoundState(): void {
            this._winPresentationPhase = undefined;
            this._winPresentationInterrupt = undefined;
        }

        /**
         * Returns TRUE if game is currently in a feature and should not update balance on the end of the count up
         * @param gameState The game state
         */
        protected abstract isInFeature( gameState: string ): boolean;

        /**
         * Update the win amount. This may be overriden by the game.
         * @param winAmount the total win amount for the spin
         */
        protected doUpdateWinAmount( winAmount: number ): void {
            if ( winAmount !== undefined ) {
                // Update the balance
                const winDelta: number = ( winAmount - this._shownWinAmount );
                if ( winDelta > 0 ) {
                    Zen.Message.postPriority( FinancialMessage.ADJUST_BALANCE, winDelta );
                }

                this._shownWinAmount = winAmount;
            }
        }

        /**
         * Handle when the count up is complete
         * @param winAmount The win amount from the countup.
         * @param spinResult The spin result
         */
        protected doCountUpComplete( winAmount: number, spinResult: Zen.Slots.ISpinResult ): void {

            Zen.Message.postPriority( WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN, winAmount );

            // Snap console win to final amount once countup is complete.
            if ( winAmount !== undefined ) {
                Zen.Message.postPriority( FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: winAmount } );
            }

            if ( ( winAmount > 0 ) && ( this._config.countUpHoldDelay > 0.0 ) ) {
                Zen.TimerManager.startUniqueTimer(
                    "WinCountUpListenerDelay",
                    this._config.countUpHoldDelay,
                    this.sendCountUpCompleteMessages.bind( this, spinResult ) );
            } else {
                this.sendCountUpCompleteMessages( spinResult );
            }
        }

        /**
         * Message handler for user interruptions.
         * @param message
         */
        protected onUserInterrupt( message: Zen.IMessage ): boolean {
            if ( Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE ) ) {
                Zen.Message.post( Zen.Slots.WinPresentationMessage.COUNT_UP_INTERRUPTED );
            }

            if ( this._isActive ) {
                const autoPlayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
                const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                if ( autoPlayActive || ( gameState === GameStates.FREE_SPINS ) ) {
                    this.sendInterruptMessage( WinPresentationInterrupt.USER_ACTION );
                }
                return true;
            }
            return false;
        }

        /**
         * Capture the reason for a win presentation interrupt and post a message to trigger the interruption.
         * @param interruptType Cause of the interrupt to be sent with analytics.
         */
        protected sendInterruptMessage( interruptType: string ): void {
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, interruptType );
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_INTERRUPT, interruptType );
        }

        private onResetRoundState( msg: Zen.IMessage ): boolean {
            this.resetRoundState();
            return true;
        }

        private onBetChanged( msg: Zen.IMessage ): boolean {
            if ( this._isActive ) {
                this.sendInterruptMessage( WinPresentationInterrupt.BET_CHANGE );
                return true;
            }
            return false;
        }

        private onWinPresentationStart( message: Zen.IMessage ): boolean {
            this._isActive = true;
            return true;
        }

        private onWinPresentationEnd( message: Zen.IMessage ): boolean {
            this._isActive = false;
            return true;
        }

        private onCountupStarted( message: Zen.IMessage ): boolean {
            Zen.DataManager.setValue( WinPresentationData.WIN_PRESENTATION_INTERRUPT, undefined );
            return false;
        }

        private onCountupComplete( message: Zen.IMessage ): boolean {
            let winAmount: number = 0;
            if ( Zen.Utilities.exists( message.parcel ) && Zen.Utilities.exists( message.parcel.totalWin ) ) {
                winAmount = Number( message.parcel.totalWin );
            }
            const gameState = Zen.DataManager.getValue( GameServiceData.GAME_STATE ) as string;
            const spinResult = Zen.DataManager.getValue<ISpinResult>( SlotData.SPIN_RESULT, gameState );

            this.doCountUpComplete( winAmount, spinResult );

            return true;
        }

        private onUpdateWinAmount( message: Zen.IMessage ): boolean {
            let winAmount: number;

            if ( typeof message.parcel === "number" ) {
                winAmount = Number( message.parcel );
            } else {
                const gameState = Zen.DataManager.getValue( GameServiceData.GAME_STATE ) as string;
                const spinResult = Zen.DataManager.getValue<ISpinResult>( SlotData.SPIN_RESULT, gameState );
                winAmount = ( ( spinResult !== undefined ) ? spinResult.winAmount : 0 );
            }

            if ( winAmount > 0 ) {
                this.doUpdateWinAmount( winAmount );
            }

            return true;
        }

        private onIncrementWinAmount( message: Zen.IMessage ): boolean {
            let winAmount: number;

            if ( message.parcel !== undefined ) {
                winAmount = Number( message.parcel );

                if ( winAmount > 0 ) {
                    this.doUpdateWinAmount( this._shownWinAmount + winAmount );
                }
            }

            return true;
        }
    }
}