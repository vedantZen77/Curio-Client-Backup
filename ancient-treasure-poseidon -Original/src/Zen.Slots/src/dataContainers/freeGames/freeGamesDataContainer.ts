module Zen.Slots {

    /**
     * A free games data container, which holds various data as required
     * by free games.
     */
    export class FreeGamesDataContainer extends BaseSubscribable implements IDataContainer {

        private _config: FreeGamesConfig;
        private _playLaterSelected: boolean = false;
        private _isDialogueDisplayed: boolean = false;
        private _isRefresh: boolean = true;
        private _dialogHasDisplayed: boolean = false;
        private _isUpdateStatusPending: boolean = false;

        /** The name of this container. */
        public readonly name: string = "FreeGamesContainer";

        /**
         * Creates a new free games container.
         */
        public constructor() {
            super();

            // Register this as a new container for the data manager.
            DataManager.registerContainer( this );

            // Listen for various button click messages.
            this.subscribe( FreeGamesMessage.FREE_GAMES_DISCARD_CLICKED, this.onDiscardClicked.bind( this ) );
            this.subscribe( FreeGamesMessage.FREE_GAMES_NEXT, this.onDisplayNextOffer.bind( this ) );
            this.subscribe( FreeGamesMessage.FREE_GAMES_RESUME_BUTTON_CLICKED, this.onResumeOrActivate.bind( this ) );
            this.subscribe( FreeGamesMessage.FREE_GAMES_ACTIVATE_OFFER, this.onResumeOrActivate.bind( this ) );
            this.subscribe( FreeGamesMessage.FREE_GAMES_KEEP_CLICKED, this.onKeepOffer.bind( this ) );
            this.subscribe( FreeGamesMessage.FREE_GAMES_CONTINUE, this.onContinuePressed.bind( this ) );
            this.subscribe( FreeGamesMessage.PLAY_FREE_GAMES_LATER, this.onPlayLater.bind( this ) );
            this.subscribe( FreeGamesMessage.BACK_TO_GAME, this.onBackToGame.bind( this ) );
            this.subscribe( FreeGamesMessage.CLOSE_ALL_DIALOGS, this.onCloseAll.bind( this ) );

            // Listen for update state requests.
            this.subscribe( FreeGamesMessage.UPDATE_STATE, this.updateState.bind( this ) );

            // Monitor free games screen requests.
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_AWARDED, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL_WINS, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_WINS, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_DISCARD, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_EXPIRED, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_REMAINING, this.onDialogMessage.bind( this ) );
            this.subscribe( FreeGamesDialog.DIALOG_FREEGAMES_RESUME, this.onDialogMessage.bind( this ) );

            // Listen for the service config asset load, to ensure it is loaded and the properties may be extracted from it.
            if ( Zen.AssetManager.isAssetLoaded( Zen.CoreAsset.SERVICE_CONFIG ) ) {
                this.onActivateServiceMessage( undefined );
            } else {
                this.subscribe( Zen.AssetManager.Messages.AssetLoaded + Zen.CoreAsset.SERVICE_CONFIG, this.onActivateServiceMessage.bind( this ) );
            }
        }

        /**
         * Gets a value from this container using the specified propertyName and param.
         * @param propertyName The name of the property to retrieve from this container.
         * @param param The optional parameter to use when getting the value.
         */
        public getValue<T>( propertyName: string, param?: any ): T {

            // If, for some reason, the config isn't loaded, load it at this time.
            if ( !Utilities.exists( this._config ) ) {
                this.loadConfig();
            }

            let val: any;

            // TODO: These should be enumerations.
            switch ( propertyName ) {
                case FreeGamesDataKey.FREEGAMES_ALLOWED_FEATURES:
                    val = this._config.allowedFeatures;
                    break;
                case FreeGamesDataKey.FREEGAMES_EXPIRATION_FEATURES:
                    val = this._config.allowedExpirationFeatures;
                    break;
                case FreeGamesDataKey.FREEGAMES_CLEAR_WIN_ON_ACTIVATION_FEATURES:
                    val = this._config.clearWinAmountOnActivationFeatures;
                    break;
                case FreeGamesDataKey.FREEGAMES_RUBBISH_BIN_ALLOWED_FEATURES:
                    val = this._config.rubbishBinAllowedFeatures;
                    break;
                case FreeGamesDataKey.FREEGAMES_CONSOLE_UPDATE_ALLOWED_FEATURES:
                    val = this._config.allowedConsoleUpdateFeatures;
                    break;
                case FreeGamesDataKey.FREEGAMES_IS_RUBBISH_BIN_ALLOWED:
                    val = this.isRubbishBinAllowed();
                    break;
                case FreeGamesDataKey.FREEGAMES_CURRENT_FEATURE_ALLOWED:
                    val = this.isCurrentFeatureAllowed();
                    break;
                case FreeGamesDataKey.FREEGAMES_IS_CONSOLE_UPDATE_ALLOWED:
                    val = this.areConsoleUpdatesAllowed();
                    break;
                case FreeGamesDataKey.FREEGAMES_PLAY_LATER_SELECTED:
                    val = this._playLaterSelected;
                    break;
                case FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED:
                    val = this._isDialogueDisplayed;
                    break;
                case FreeGamesDataKey.FREEGAMES_IS_REFRESH:
                    val = this._isRefresh;
                    break;
                case FreeGamesDataKey.FREEGAMES_IS_LAST_FREE_GAME:
                    val = this.isLastGame();
                    break;
            }

            return ( val as T );
        }

        /**
         * Sets a value in this container using the specified propertyName and param.
         * @param propertyName The name of the property to set in this container.
         * @param value The value to be set.
         * @param param The optional parameter to use when setting the value.
         */
        public setValue<T>( propertyName: string, value: T, param?: any ): boolean {
            let val: any = value;
            switch ( propertyName ) {
                case FreeGamesDataKey.FREEGAMES_IS_REFRESH:
                    this._isRefresh = Boolean( val );
                    return true;
            }

            return false;
        }

        private isLastGame(): boolean {
            let currentOffer = FreeGamesUtilities.getCurrentOffer();
            if ( !Utilities.exists( currentOffer ) ) {
                return true;
            }
            if ( currentOffer.gamesRemaining <= 0 ) {
                return true;
            }
            return false;
        }

        /**
         * Indicates if updates to the free games console are allowed based on the current feature.
         */
        private areConsoleUpdatesAllowed(): boolean {
            let feature: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.allowedConsoleUpdateFeatures.indexOf( feature ) !== -1;
        }

        /**
         * Indicates if the free games action is allowed based on the current feature.
         */
        private isCurrentFeatureAllowed(): boolean {
            let feature: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return this._config.allowedFeatures.indexOf( feature ) !== -1;
        }

        /**
         * Indicates if the rubbish bin is allowed based on the current feature and whether autoplay is currently active.
         */
        private isRubbishBinAllowed(): boolean {
            let featureName: string = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            let autoPlayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );

            let hasFreeSpin: number = Zen.DataManager.getValue<number>( Zen.Slots.SlotData.FREE_SPINS_REMAINING );

            return !autoPlayActive && this._config.rubbishBinAllowedFeatures.indexOf( featureName ) !== -1 &&
                ( hasFreeSpin === 0 || hasFreeSpin === undefined );
        }

        /**
         * Updates the free games state and potentially displays a free games screen when appropriate.
         * @param isRefresh Indicates if this state update is part of a refresh.
         */
        private updateState( message: IMessage ): boolean {
            // TODO: This should be handled either via a message or perhaps in setValue.
            // Copy over the logic from FreeGamesManager once this is figured out.
            // This needs to be done in such a way where the action can either send a message
            // or setValue in the data manager in order to trigger this.

            let gameState: string = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE );
            let currentOffer = FreeGamesUtilities.getCurrentOffer();

            if ( currentOffer !== undefined ) {
                FreeGamesUtilities.sendFreeGamesReplaceInfo( currentOffer );
                if ( FreeGamesUtilities.offerIsExpiredOrDiscarded( currentOffer ) ) {

                    // Delay the showing of expiration if not in a feature which allows this.
                    if ( this._config.doesFeatureAllowExpiration( gameState ) ) {
                        if ( currentOffer.isExpired || currentOffer.isDiscarded ) {
                            if ( this._isRefresh && currentOffer.isCompleted ) {
                                this.handleCompleteCurrentOffer();
                            } else {
                                this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_EXPIRED );
                            }
                        } else {
                            this.handleCompleteCurrentOffer();
                        }

                        // Make sure to unset the current
                        Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, undefined );
                    } else {
                        if ( this._isRefresh && !this._dialogHasDisplayed ) {

                            // Show resume dialog
                            this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_RESUME );
                            this._dialogHasDisplayed = true;
                        }
                    }
                } else {

                    // Delay the showing of completion if not in a feature which allows this.
                    if ( this._config.doesFeatureAllowExpiration( gameState ) ) {

                        // Check if complete
                        if ( currentOffer.isCompleted ) {
                            this.handleCompleteCurrentOffer();
                        } else {
                            if ( this._isRefresh ) {

                                // Show resume dialog if it has not been shown already.
                                if ( !this._dialogHasDisplayed ) {
                                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_RESUME );
                                }

                            } else {
                                // update console
                                FreeGamesUtilities.updateConsoleForFreeGames( currentOffer, false );
                            }
                        }
                    } else {

                        // If in a freeSpins/bonus feature, show a resume screen on refresh, unless it has
                        // already been shown.
                        if ( this._isRefresh && !this._dialogHasDisplayed ) {
                            this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_RESUME );
                        }
                    }
                }
            } else {

                // Delay the showing of new offers if not in a feature which allows this.
                if ( this._config.doesFeatureAllowExpiration( gameState ) ) {

                    // No current offer, check if there are more.
                    if ( !this._playLaterSelected && FreeGamesUtilities.hasNextOffer() ) {

                        // Get the next offer.
                        let offer = FreeGamesUtilities.getNextOffer();
                        FreeGamesUtilities.sendFreeGamesReplaceInfo( offer );

                        // Not in a free game, but have offers.
                        this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_AWARDED );

                        FreeGamesUtilities.updateConsoleForFreeGames( offer, true );
                    } else {
                        FreeGamesUtilities.updateConsoleForRealGames();
                        Zen.Message.postPriority( Zen.Slots.FinancialMessage.CHECK_BET_BOUNDS );
                    }
                }
            }

            return true;
        }

        private onActivateServiceMessage( message: IMessage ): boolean {
            if ( !Utilities.exists( this._config ) ) {
                this.loadConfig();
            }
            return true;
        }

        private loadConfig(): void {
            // Load the service config json, then parse configuration from the 'freeGames' section within it.
            let json: any = Zen.AssetManager.getAssetData( CoreAsset.SERVICE_CONFIG );
            if ( Utilities.exists( json ) ) {
                this._config = new FreeGamesConfig();
                if ( Utilities.exists( json.freeGames ) ) {
                    this._config.populateFromJson( json.freeGames );
                } else {
                    throw new Error( "FreeGames: Service config must contain a 'freeGames' object." );
                }
            } else {
                throw new Error( "FreeGames: Service config does not exist after service activation." );
            }
        }

        private onDiscardClicked( msg: IMessage ): boolean {

            let offerId: string;
            let offer = FreeGamesUtilities.getCurrentOffer();

            // If the current offer is non-existent, discarded, expired or complete, it is not the one being currently displayed on a screen from
            // which discard can be initiated. Therefore, grab the next offer.
            if ( offer === undefined || FreeGamesUtilities.offerIsExpiredOrDiscarded( offer ) || offer.isCompleted ) {

                // If the offer is undefined, this may be due to the user selecting an offer but never spinning against it.
                // Check the bet to see if the offer id is there and, if so, use it instead.
                offerId = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
                if ( offerId === undefined ) {
                    // It is also possible that the offer id is not set in the bet. If not, then it is technically the next offer
                    // in line that is being rejected.

                    offer = FreeGamesUtilities.getNextOffer();
                    if ( Utilities.exists( offer ) ) {
                        offerId = offer.id;
                    } else {
                        throw new Error( "No free games offer is active to be rejected." );
                    }
                }
            } else {
                offerId = offer.id;
            }

            const isCurrentOffer = ( Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID ) === offerId );

            // Set the offer to be active.
            zenDiagnostics.debug( "[FG] Discard clicked for offer: " + offerId );
            FreeGamesUtilities.activateOfferById( offerId, false, false );

            // Show completion screen before discarding it.
            this.handleCompleteCurrentOffer( false );

            FreeGamesUtilities.activateOfferById( offerId, false, false );
            FreeGamesUtilities.rejectOfferById( offerId );

            // Reset the offer id in the bet as well as removing the offer from the list.
            zenDiagnostics.debug( "[FG] Unsetting offer: " + offerId );
            FreeGamesUtilities.deactivateCurrentOffer();

            // If the current offer was discarded, force send of the BET_CHANGED message because at
            // this point ASF can't distinguish if the bet changed since it has already due to the
            // offer change.
            if ( isCurrentOffer ) {
                let currentBet = Zen.DataManager.getValue( Zen.Slots.BetData.CURRENT_BET );
                Message.postPriority( Zen.Slots.FinancialMessage.BET_CHANGED, currentBet );
            }

            return true;
        }

        private onDisplayNextOffer( msg: IMessage ): boolean {

            // Show the next offer to be activated.
            let offer = FreeGamesUtilities.getNextOffer();
            FreeGamesUtilities.sendFreeGamesReplaceInfo( offer );
            this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_AWARDED );
            return true;
        }

        private onResumeOrActivate( msg: IMessage ): boolean {
            let offer = FreeGamesUtilities.getCurrentOffer();
            if ( offer === undefined || FreeGamesUtilities.offerIsExpiredOrDiscarded( offer ) ) {
                offer = FreeGamesUtilities.getNextOffer();
            }

            // Only activate if not currently activated.
            let activeOffer = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
            if ( offer !== undefined && offer.id !== activeOffer ) {

                // Only clear if the game is in a state that requires it.
                let state = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                let shouldClear = this._config.shouldClearWinAmountOnFreeGamesActivation( state );
                FreeGamesUtilities.activateOffer( offer, false, shouldClear );
                Zen.Message.postPriority( FreeGamesMessage.OFFER_ACTIVATED_FOR_PLAY, offer );
            }
            return true;
        }

        private onKeepOffer( msg: IMessage ): boolean {
            let offer = FreeGamesUtilities.getCurrentOffer();

            if ( offer === undefined || FreeGamesUtilities.offerIsExpiredOrDiscarded( offer ) ) {

                // If there is no current offer, then we might have a new offer.
                // Verify this first, then show a screen to activate it.
                if ( !FreeGamesUtilities.hasNextOffer() ) {
                    throw new Error( "No offer id to keep!" );
                }

                this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_AWARDED );
            } else if ( offer.gamesRemaining > 0 ) {

                // If there is an offer active, show freegames remaining. Otherwise, show resume.
                let activeOffer = Zen.DataManager.getValue<string>( Zen.Slots.BetData.OFFER_ID );
                if ( offer !== undefined && activeOffer !== undefined && offer.id === activeOffer ) {
                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_REMAINING );
                } else {
                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_RESUME );
                }
            }
            return true;
        }

        private onContinuePressed( msg: IMessage ): boolean {
            FreeGamesUtilities.deactivateCurrentOffer();

            let offer = FreeGamesUtilities.getNextOffer();
            if ( offer !== undefined ) {
                FreeGamesUtilities.sendFreeGamesReplaceInfo( offer );
                this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_AWARDED );
            } else {

                // No games left, determine if there was a win and display.
                let currentOffer = FreeGamesUtilities.getCurrentOffer();
                if ( currentOffer !== undefined ) {
                    FreeGamesUtilities.sendFreeGamesReplaceInfo( offer );
                    let dialog = FreeGamesUtilities.offerHasWinnings( currentOffer ) ?
                        FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL_WINS : FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL;

                    this.showDialog( dialog );
                } else {
                    Zen.Message.postPriority( Zen.Slots.FinancialMessage.CHECK_BET_BOUNDS );
                }
            }
            return true;
        }

        private onPlayLater( msg: IMessage ): boolean {
            this._playLaterSelected = true;
            FreeGamesUtilities.updateConsoleForRealGames( true );
            Zen.DataManager.setValue( Zen.Slots.BetData.OFFER_ID, undefined );
            Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.SET_CURRENT_GAME, undefined );
            Zen.Message.postPriority( Zen.Slots.FinancialMessage.CHECK_BET_BOUNDS );
            this.closeAllDialogs();

            return true;
        }

        private onBackToGame( msg: IMessage ): boolean {

            // Set this flag to prevent offers from coming up again.
            this._playLaterSelected = true;
            Zen.Message.postPriority( Zen.Slots.FinancialMessage.CHECK_BET_BOUNDS );
            this.closeAllDialogs();
            FreeGamesUtilities.clearWinAmount();

            return true;
        }

        private closeAllDialogs(): void {
            Zen.Message.postPriority( FreeGamesMessage.CLOSE_ALL_DIALOGS );
        }

        private onCloseAll( msg: IMessage ): boolean {
            if ( !FreeGamesUtilities.hasActiveOffer() ) {
                FreeGamesUtilities.updateConsoleForRealGames( true );
            }

            // As per Derivco, the GameStatusAPI needs to be called when the Free Games dialogs are dismissed
            // and you're back to the game... But our current Free Games dialogs call CLOSE_ALL_DIALOGS on
            // pretty much every button click, even if another dialog comes up, so there's no easy way of knowing
            // if we're actually done with all the Free Games dialogs. And just making it a non-priority post
            // isn't always enough time, so we're forced to wait a small amount of time and then see if all
            // the dialogs have gone away and it's safe to turn over control to V/Titan.
            //
            // Furthermore, CLOSE_ALL_DIALOGS gets called extremely often... even if there aren't any actual dialogs
            // to close, so we need to safeguard this call so it's not done excessively.
            //
            // TODO: I hate everything about this, but this is the best solution without massive changes to the
            // way the Free Games dialog system operates.
            if ( this._isDialogueDisplayed && !this._isUpdateStatusPending ) {
                TimerManager.startUniqueTimer( "FGUpdateStatus", 0.5, this.onUpdateStatusTimer.bind( this ) );
                this._isUpdateStatusPending = true;
            }

            this._isDialogueDisplayed = false;

            return true;
        }

        private onUpdateStatusTimer(): void {
            if ( !this._isDialogueDisplayed ) {
                Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.UPDATE_GAME_STATUS );
                this._isUpdateStatusPending = false;
            } else {
                TimerManager.startUniqueTimer( "FGUpdateStatus", 0.5, this.onUpdateStatusTimer.bind( this ) );
            }
        }

        /** A simple debug capturing of freegames screen display requests */
        private onDialogMessage( msg: IMessage ): boolean {

            this._isDialogueDisplayed = true;

            // Now display the new screen.
            zenDiagnostics.debug( `[FG] onDialogMessage: ${ msg.code }` );
            return true;
        }

        /**
         * Shows the provided free games dialog.
         * @param dialog The dialog to be displayed.
         */
        private showDialog( dialog: FreeGamesDialog ): void {

            this._dialogHasDisplayed = true;

            this._isUpdateStatusPending = true; // Suppress initial call

            // Close any active dialogs before displaying a new one.
            Zen.Message.postPriority( FreeGamesMessage.CLOSE_ALL_DIALOGS );

            // Now display the new screen.
            zenDiagnostics.debug( `[FG] Showing Free Game Screen: ${ FreeGamesDialog[dialog] }` );
            Zen.Message.postPriority( dialog );

            Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.UPDATE_GAME_STATUS, true );
            this._isUpdateStatusPending = false; // Restore initial call
        }

        /**
         * Handles the current offer as complete.
         */
        private handleCompleteCurrentOffer( deactivate: boolean = true ): void {
            let currentOffer = FreeGamesUtilities.getCurrentOffer();
            if ( currentOffer === undefined ) {
                throw new Error( "handleCompleteCurrentOffer cannot process an undefined offer." );
            }
            if ( FreeGamesUtilities.offerHasWinnings( currentOffer ) ) {
                if ( FreeGamesUtilities.hasNextOffer() ) {

                    // Complete, wins, but more offers exist.
                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_WINS );
                } else {

                    // Complete, wins, no other offers exist.
                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL_WINS );
                    FreeGamesUtilities.updateConsoleForRealGames();
                }

            } else {
                if ( FreeGamesUtilities.hasNextOffer() ) {

                    // Complete, no wins, but more offers exist.
                    this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE );
                } else {

                    // Complete, no wins, no other offers exist.
                    if ( FreeGamesUtilities.getCurrentOffer().gamesPlayed > 0 ) {
                        this.showDialog( FreeGamesDialog.DIALOG_FREEGAMES_COMPLETE_ALL );
                    }

                    FreeGamesUtilities.updateConsoleForRealGames();
                }
            }

            // Make sure to deactivate the current offer.
            if ( deactivate ) {
                FreeGamesUtilities.deactivateCurrentOffer();
            }

            // Stop AutoPlay, if currently active.
            Zen.Message.postPriority( Zen.Slots.AutoPlayMessage.STOP );

            // Since autoplay may have been stopped, re-check the availability of the
            // free games rubbish bin
            const isRubbishBinAllowed = this.isRubbishBinAllowed();
            if ( isRubbishBinAllowed ) {
                Zen.Message.postPriority( FreeGamesMessage.RUBBISH_SHOW );
            }

            // Enable the console. Note that this is only done here because the only other place which does it is
            // the action queue, which is not accessible from here.
            Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );
        }
    }
}