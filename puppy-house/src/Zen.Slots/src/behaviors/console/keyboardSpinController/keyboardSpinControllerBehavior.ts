module Zen.Console {

    export class KeyboardSpinControllerBehaviorConfig extends BaseBehaviorConfig {
        public holdThresholdSeconds: number = 0.2;
        public skipThresholdSeconds: number = 0.6;
    }

    /**
     * Handles advanced keyboard controls for Space / Enter:
     * - single press: handled by existing bindings to spin button
     * - hold: forces Turbo, chains continuous spins, skips win animations after 600 ms
     * - confirm: closes dialogs / resumes gameplay if UI is blocked
     */
    export class KeyboardSpinControllerBehavior extends BaseBehavior {

        private static readonly SPACE_KEY: number = 32;
        private static readonly ENTER_KEY: number = 13;

        private _holdThresholdSeconds: number;
        private _skipThresholdSeconds: number;

        private _currentKeyCode?: number;
        private _holdTimerName?: string;
        private _skipTimerName?: string;

        private _isHoldActive: boolean = false;
        private _continuousSpin: boolean = false;
        private _forcedTurbo: boolean = false;
        private _restoreSpinSpeed?: Zen.Slots.SpinSpeed;
        private _awaitingPostDialogSpin: boolean = false;
        private _skipTriggered: boolean = false;

        private _continuousSpinTimerName?: string;
        private readonly _continuousSpinIntervalSeconds: number = 0.05;
        private _quickStopRequested: boolean = false;
        private _isPausedForBigWin: boolean = false;
        private _interruptedWinPresentation: boolean = false;
        private _enterPressedWithFeatureBuyActive: boolean = false;
        private _introSkipInProgress: boolean = false;
        private _enterPressedForIntroSkip: boolean = false;
        private _introJustSkipped: boolean = false;
        private _introScreenClosed: boolean = false;
        private _waitingForWinValueDisplay: boolean = false;
        private _winValueDisplayWaitTimerName?: string;
        private _winValueVisibilityCheckTimerName?: string;
        private _isPausedForRegularWin: boolean = false;

        public constructor( config: KeyboardSpinControllerBehaviorConfig ) {
            super( config );
            this._holdThresholdSeconds = config.holdThresholdSeconds;
            this._skipThresholdSeconds = config.skipThresholdSeconds;
        }

        public clone(): IBehavior {
            return new KeyboardSpinControllerBehavior( this._config as KeyboardSpinControllerBehaviorConfig );
        }

        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this.subscribe( SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
            this.subscribe( SystemMessage.KEY_UP, this.onKeyUp.bind( this ) );
            this.subscribe( Zen.Slots.ReelMessage.SPIN_START, this.onSpinStart.bind( this ) );
            this.subscribe( Zen.Slots.ReelMessage.SPIN_STOP, this.onSpinStop.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_START, this.onWinPresentationStarted.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE, this.clearSkipTimer.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE, this.onCountUpComplete.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_CLEAR, this.onWinPresentationCleared.bind( this ) );
            this.subscribe( "Game.WinPresentation.Notifications.ON_PRESENTATION_COMPLETED", this.onWinPresentationCompleted.bind( this ) );
            this.subscribe(
              Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT,
              this.onWinPresentationUserInterrupt.bind(this),
            );
            this.subscribe(
              Zen.Slots.WinPresentationMessage.WIN_INTERRUPT,
              this.onWinPresentationUserInterrupt.bind(this),
            );
            
            // Subscribe to fade-out messages to prevent win value from hiding during pause
            this.subscribe( "Game.BigWin.Operations.DO_FADE_OUT", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "Config.BigWin.Operations.DO_FADE_OUT_IMMEDIATELY", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "GAME_START_ROUND", this.onGameStartRound.bind( this ) );
            
            // Subscribe to win value display state changes
            this.subscribe( "${Zen.Slots.WinPresentationMessage.COUNT_UP_COMPLETE}", this.onWinValueDisplayStarted.bind( this ) );
            this.subscribe( "Config.BigWin.Notifications.ON_GENERIC_BIG_WIN_COUNTING_COMPLETE", this.onWinValueDisplayStarted.bind( this ) );
            this.subscribe( "${Game.BigWin.Operations.DO_FADE_OUT}", this.onWinValueDisplayStarted.bind( this ) );
            this.subscribe( "CONTINUE_CLICKED", this.onContinueClicked.bind( this ) );
            this.subscribe( "Config.IntroScreen.Notifications.ON_INTRO_SCREEN_CLOSED", this.onIntroScreenClosed.bind( this ) );
            const transitionToBaseCompleted = ( globalThis as any ).Game?.Transition?.Notifications?.ON_TRANSITION_TO_BASE_COMPLETED;
            if ( transitionToBaseCompleted ) {
                this.subscribe( transitionToBaseCompleted, this.onTransitionToBaseCompleted.bind( this ) );
            }
            this.subscribe( Zen.Console.KeyboardSpinControllerMessages.PAUSE_CONTINUOUS_SPIN, this.onPauseContinuousSpin.bind( this ) );
            this.subscribe( Zen.Console.KeyboardSpinControllerMessages.RESUME_CONTINUOUS_SPIN, this.onResumeContinuousSpin.bind( this ) );
            
            this.subscribe( "Game.IntroScreen.Operations.DO_INITIATE_INTRO_SCREEN", this.onIntroScreenInitiated.bind( this ) );
            this.subscribe( "Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onIntroScreenShown.bind( this ) );
            
            this.subscribe( "FeatureBuy.Keyboard.Enter", this.onFeatureBuyEnterPressed.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
        }

        public destroy(): void {
            this.stopHoldTimer();
            this.clearSkipTimer();
            this.clearWinValueDisplayWaitTimer();
            this.clearWinValueVisibilityCheckTimer();
            this._isPausedForBigWin = false;
            this._isPausedForRegularWin = false;
            super.destroy();
        }
        

        /**
         * Handles KEY_DOWN events for Space/Enter.
         */
        private onKeyDown( message: Zen.IMessage ): boolean {
            const event = message.parcel as KeyboardEvent;
            const keyCode: number = event?.keyCode;
            if ( !this.isSupportedKey( keyCode ) ) {
                return false;
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                const skipButtonEnabled = Zen.DataManager.getValue<boolean>( Game.IntroScreen.Data.SKIP_BUTTON_ENABLED );
                const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
                const isIntroActive = this.isIntroScreenActive();
                
                const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                const isBaseGame = gameState === Game.GameStates.BASE_GAME;
                // Only treat intro as visible if intro is truly active.
                // Mouse-close can leave SKIP_BUTTON_ENABLED true briefly while intro is already inactive.
                const isIntroScreenVisible = isIntroActive && skipButtonEnabled === true && isBaseGame && !this._introJustSkipped && !this._introScreenClosed;
                
                if ( isIntroActive || isIntroScreenVisible ) {
                    this._enterPressedForIntroSkip = true;
                    this._introJustSkipped = true;
                    
                    const wasEnterToSpinEnabled = enterToSpinEnabled;
                    if ( wasEnterToSpinEnabled ) {
                        Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, false );
                        Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_DISABLED );
                    }
                    
                    event?.preventDefault?.();
                    event?.stopPropagation?.();
                    event?.stopImmediatePropagation?.();
                    
                    this.handleIntroScreenSkip( event, undefined, wasEnterToSpinEnabled );
                    
                    Zen.TimerManager.startUniqueTimer( "ClearIntroJustSkipped", 0.5, () => {
                        this._introJustSkipped = false;
                    } );
                    
                    return true;
                } else {
                    if ( this._introJustSkipped ) {
                        this._introJustSkipped = false;
                    }
                }
            }

            const isUIBlocked = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.IS_UI_BLOCKED );
            const freeGamesDialogueDisplayed = Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED );
            const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const isInFreeSpinsState = this.isInFreeSpinsState( gameState );
            
            // Keep base-game behavior unchanged, but allow Space/Enter hold to arm during free spins
            // where GAME_PLAYABLE can briefly be false between auto rounds.
            if ( isUIBlocked || freeGamesDialogueDisplayed || ( !gamePlayable && !isSpinning && !isInFreeSpinsState ) ) {
                return false;
            }

            if ( this._enterPressedWithFeatureBuyActive ) {
                return true;
            }

            if ( this.isIntroScreenActive() ) {
                if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ||
                     keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                    const skipButtonEnabled = Zen.DataManager.getValue<boolean>( Game.IntroScreen.Data.SKIP_BUTTON_ENABLED );
                    if ( skipButtonEnabled === false ) {
                        event?.preventDefault?.();
                        event?.stopPropagation?.();
                        return true;
                    }
                    
                    let wasSpaceToSpinEnabled: boolean | undefined = undefined;
                    let wasEnterToSpinEnabled: boolean | undefined = undefined;
                    
                    if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                        wasSpaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                        if ( wasSpaceToSpinEnabled ) {
                            Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN, false );
                            Zen.Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_DISABLED );
                        }
                    }
                    if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                        wasEnterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
                        if ( wasEnterToSpinEnabled ) {
                            Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, false );
                            Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_DISABLED );
                        }
                    }
                    
                    this.handleIntroScreenSkip( event, wasSpaceToSpinEnabled, wasEnterToSpinEnabled );
                    this._currentKeyCode = undefined;
                    this._awaitingPostDialogSpin = false;
                    return true;
                }
            }

            // Fix for Feature Buy Menu Spin Interaction
            // If feature buy menu/confirmation is open and user presses space, close menu and trigger spin
            if ( this.isFeatureBuyMenuActive() ) {
                if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                    const spaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                    if ( !spaceToSpinEnabled ) {
                        return false;
                    }
                    // Force close the feature buy menu logic
                    Zen.Message.postPriority( "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU" );
                    
                    // Manually remove from ESC stack to prevent ghost menus
                    Zen.Message.postPriority( Zen.Console.EscapeDialogStackMessages.REMOVE, { id: "featureBuy.selectionMenu" } );
                    Zen.Message.postPriority( Zen.Console.EscapeDialogStackMessages.REMOVE, { id: "featureBuy.confirmation" } );
                    
                    // Trigger spin
                    this.triggerSpinIfPossible();
                    
                    event?.preventDefault?.();
                    event?.stopPropagation?.();
                    return true;
                } else if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                    this._enterPressedWithFeatureBuyActive = true;
                    return true;
                }
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFreeSpinsChoiceMenuActive() ) {
                return true;
            }

            if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                const spaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                if ( !spaceToSpinEnabled ) {
                    // Respect the user's setting: if disabled, Space should not spin.
                    // Availability only controls whether this feature exists in the ruleset/UI.
                    return false;
                }
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
                if ( !enterToSpinEnabled ) {
                    return false;
                }
            }

            if ( this._currentKeyCode === keyCode ) {
                return true;
            }

            if ( this._enterPressedWithFeatureBuyActive || this.isFeatureBuyMenuActive() || this.isFreeSpinsChoiceMenuActive() ) {
                return true;
            }

            this._currentKeyCode = keyCode;
            this._awaitingPostDialogSpin = false;

            if ( isSpinning && !this._quickStopRequested ) {
                this._quickStopRequested = true;
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.QUICK_STOP );
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFeatureBuyMenuActive() ) {
                return true;
            }
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFreeSpinsChoiceMenuActive() ) {
                return true;
            }


            if ( this.tryConfirmDialogs() ) {
                return true;
            }

            if ( this._interruptedWinPresentation && !this.isWinPresentationActive() && keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                this._interruptedWinPresentation = false;
            }

            if ( this.isWinPresentationActive() && !this._isHoldActive ) {
                event?.preventDefault?.();
                event?.stopPropagation?.();
                event?.stopImmediatePropagation?.();
                this._interruptedWinPresentation = true;
                this.interruptWinPresentation();
                this.startHoldTimer();
                return true;
            }

            this.startHoldTimer();

            return true;
        }

        /**
         * Handles KEY_UP events for Space/Enter.
         */
        private onKeyUp( message: Zen.IMessage ): boolean {
            const event = message.parcel as KeyboardEvent;
            const keyCode: number = event?.keyCode;
            if ( !this.isSupportedKey( keyCode ) ) {
                return false;
            }


            if ( this.isIntroScreenActive() ) {
                if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ||
                     keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                    const skipButtonEnabled = Zen.DataManager.getValue<boolean>( Game.IntroScreen.Data.SKIP_BUTTON_ENABLED );
                    if ( skipButtonEnabled === false ) {
                        event?.preventDefault?.();
                        event?.stopPropagation?.();
                        return true;
                    }
                    event?.preventDefault?.();
                    event?.stopPropagation?.();
                    this._currentKeyCode = undefined;
                    this._awaitingPostDialogSpin = false;
                    return true;
                }
            }

            if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                const spaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                if ( !spaceToSpinEnabled ) {
                    return false;
                }
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
                if ( !enterToSpinEnabled ) {
                    return false;
                }
            }

            let wasInHoldMode = false;
            const isEnterKey = keyCode === KeyboardSpinControllerBehavior.ENTER_KEY;
            if ( isEnterKey ) {
                wasInHoldMode = this._isHoldActive || this._continuousSpin;
            }

            if ( this._currentKeyCode === keyCode ) {    
                if ( !isEnterKey ) {
                    wasInHoldMode = this._isHoldActive || this._continuousSpin;
                }
                this.stopHoldTimer();
                this.stopContinuousSpinTimer();
                this.endHoldMode();
                this.clearSkipTimer();
                this._currentKeyCode = undefined;
            } else {
                if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || 
                     keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                    this.stopHoldTimer();
                    this.stopContinuousSpinTimer();
                    this.endHoldMode();
                }
                if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                    return false;
                }
            }

            if ( this._enterPressedWithFeatureBuyActive ) {
                this._enterPressedWithFeatureBuyActive = false;
                return true;
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFreeSpinsChoiceMenuActive() ) {
                return true;
            }

            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFeatureBuyMenuActive() ) {
                return true;
            }

            if ( this._interruptedWinPresentation && 
                 ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) ) {
                return true;
            }

            if ( this._awaitingPostDialogSpin && 
                 ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) ) {
                this.triggerSpinIfPossible();
                this._awaitingPostDialogSpin = false;
            } else if ( this._awaitingPostDialogSpin ) {
                this._awaitingPostDialogSpin = false;
            }

            if ( isEnterKey ) {
                if ( this._enterPressedForIntroSkip ) {
                    this._enterPressedForIntroSkip = false;
                    return true;
                }
                
                const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
                if ( !enterToSpinEnabled ) {
                    return false;
                }
                
                if ( !wasInHoldMode && 
                     !this._isHoldActive && 
                     !this.isFeatureBuyMenuActive() &&
                     !this.isFreeSpinsChoiceMenuActive() &&
                     !this._introSkipInProgress ) {
                    this.triggerSpinIfPossible();
                    return true;
                }
            }

            return true;
        }

        /**
         * Resets quick stop flag when a new spin starts.
         */
        private onSpinStart(): boolean {
            // console.log( "[KeyboardSpinController] onSpinStart - New spin started" );
            this._quickStopRequested = false;
            // Clear win value display wait state when a new spin starts
            // This ensures we don't block the next spin cycle
            if ( this._waitingForWinValueDisplay ) {
                // console.log( "[KeyboardSpinController] onSpinStart - Clearing win value display wait state" );
                this.clearWinValueDisplayWaitTimer();
            }
            return true;
        }

        private onSpinStop(): boolean {
            // console.log( "[KeyboardSpinController] onSpinStop - Spin stopped" );
            if ( this.isFeatureBuyMenuActive() ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
                return true;
            }
            if ( this.isFreeSpinsChoiceMenuActive() ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
                return true;
            }
            
            const isKeyStillHeld = this._isHoldActive && 
                                    ( this._currentKeyCode === KeyboardSpinControllerBehavior.SPACE_KEY ||
                                      this._currentKeyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) &&
                                    this._continuousSpin;
            
            if ( isKeyStillHeld ) {
                // Don't trigger next spin here - let onCountUpComplete handle it
                // This ensures we wait for count up to complete and win value to appear
                // console.log( "[KeyboardSpinController] onSpinStop - Key still held, waiting for count up to complete" );
            } else {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
            }
            return true;
        }

        /**
         * Starts the skip timer when a win presentation begins while the key is held.
         */
        private onWinPresentationStarted(): boolean {
            if ( this._currentKeyCode === undefined ) {
                return true;
            }

            this.startSkipTimer();
            return true;
        }

        /**
         * Interrupts the win presentation once the skip threshold is met.
         */
        private onSkipTimerElapsed(): void {
            this._skipTimerName = undefined;
            if ( this._currentKeyCode !== undefined ) {
                this.interruptWinPresentation();
            }
        }

        /**
         * Cancels any active skip timer.
         */
        private clearSkipTimer(): boolean {
            if ( this._skipTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._skipTimerName );
                this._skipTimerName = undefined;
            }
            this._skipTriggered = false;
            return true;
        }

        private onWinPresentationCleared(): boolean {
            return true;
        }

        private onWinPresentationCompleted(): boolean {
            this._interruptedWinPresentation = false;
            return true;
        }

        private onContinueClicked(): boolean {
            this._currentKeyCode = undefined;
            this._introSkipInProgress = false;
            this._interruptedWinPresentation = false;
            this._skipTriggered = false;
            // this._enterPressedForIntroSkip = false;
            // this._introScreenClosed = true;
            return true;
        }

        private onIntroScreenClosed(): boolean {
            this._introSkipInProgress = false;
            this._enterPressedForIntroSkip = false;
            this._introJustSkipped = false;
            this._introScreenClosed = true;
            return true;
        }

        private onIntroScreenInitiated(): boolean {
            this._introScreenClosed = false;
            const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
            if ( enterToSpinEnabled ) {
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, false );
                Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_DISABLED );
            }
            return false;
        }

        private onIntroScreenShown(): boolean {
            this._introScreenClosed = false;
            const enterToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
            if ( enterToSpinEnabled ) {
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, false );
                Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_DISABLED );
            }
            return false;
        }

        private onTransitionToBaseCompleted(): boolean {
            // Fully reset all hold-related state to ensure hold spacebar functionality works after transition
            this.stopHoldTimer();
            this.stopContinuousSpinTimer();
            this.endHoldMode();
            this.clearSkipTimer();
            this.clearWinValueDisplayWaitTimer();
            this.clearWinValueVisibilityCheckTimer();
            
            // Reset all hold-related flags
            this._currentKeyCode = undefined;
            this._isHoldActive = false;
            this._continuousSpin = false;
            this._forcedTurbo = false;
            this._restoreSpinSpeed = undefined;
            this._awaitingPostDialogSpin = false;
            this._skipTriggered = false;
            this._interruptedWinPresentation = false;
            this._quickStopRequested = false;
            this._isPausedForBigWin = false;
            this._isPausedForRegularWin = false;
            this._waitingForWinValueDisplay = false;
            this._enterPressedWithFeatureBuyActive = false;
            this._enterPressedForIntroSkip = false;
            this._introSkipInProgress = false;
            
            return true;
        }

        private startHoldTimer(): void {
            if ( this._currentKeyCode !== KeyboardSpinControllerBehavior.SPACE_KEY &&
                 this._currentKeyCode !== KeyboardSpinControllerBehavior.ENTER_KEY ) {
                return;
            }

            if ( !this.isHoldTurboKeyAllowed( this._currentKeyCode ) ) {
                return;
            }

            this.stopHoldTimer();
            this._holdTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_HoldTimer",
                this._holdThresholdSeconds,
                this.onHoldThresholdReached.bind( this )
            );
        }

        private stopHoldTimer(): void {
            if ( this._holdTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._holdTimerName );
                this._holdTimerName = undefined;
            }
        }

        private onHoldThresholdReached(): void {
            this._holdTimerName = undefined;

            if ( this.isFeatureBuyMenuActive() ) {
                return;
            }
            if ( this.isFreeSpinsChoiceMenuActive() ) {
                return;
            }

            if ( this._currentKeyCode === undefined || this._isHoldActive ) {
                return;
            }

            if ( this._currentKeyCode !== KeyboardSpinControllerBehavior.SPACE_KEY &&
                 this._currentKeyCode !== KeyboardSpinControllerBehavior.ENTER_KEY ) {
                return;
            }

            if ( !this.isHoldTurboKeyAllowed( this._currentKeyCode ) ) {
                return;
            }

            this._isHoldActive = true;
            this._continuousSpin = true;

            const previousSpeed = this.getCurrentSpinSpeed();

            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, true );
            Zen.DataManager.setValue( Game.General.Data.FORCED_TURBO_ACTIVE, true );

            if ( previousSpeed !== Zen.Slots.SpinSpeed.TURBO ) {
                this._forcedTurbo = true;
                this._restoreSpinSpeed = previousSpeed;
                this.applySpinSpeed( Zen.Slots.SpinSpeed.TURBO );
            } else {
                this._forcedTurbo = false;
                this._restoreSpinSpeed = undefined;
            }

            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            if ( isSpinning && !this._quickStopRequested ) {
                this._quickStopRequested = true;
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.QUICK_STOP );
            } else if ( !isSpinning ) {
                this.triggerSpinIfPossible();
            }

            this.startContinuousSpinTimer();
        }

        /**
         * Restores the original spin speed and exits hold mode on key release.
         * If the player released during the big win grace period, leaves FORCED_TURBO_ACTIVE true
         * so the win value and scrim stay visible until spin or click.
         */
        private endHoldMode(): void {
            if ( !this._isHoldActive ) {
                return;
            }
            if ( Zen.DataManager.getValue<boolean>( Game.General.Data.FORCED_TURBO_ACTIVE ) === false ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                return;
            }
            this._isHoldActive = false;
            this._continuousSpin = false;
            Zen.Message.postPriority( Zen.Console.KeyboardSpinControllerMessages.HOLD_ENDED );
            this._skipTriggered = false;
            this._isPausedForBigWin = false;
            this.stopContinuousSpinTimer();
            this.clearWinValueDisplayWaitTimer();

            const gracePeriodReleased = Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.BIG_WIN_GRACE_PERIOD_RELEASED ) === true;
            if ( !gracePeriodReleased ) {
                Zen.DataManager.setValue( Game.General.Data.FORCED_TURBO_ACTIVE, false );
                Zen.DataManager.setValue( Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO, false );
            }

            if ( this._forcedTurbo && this._restoreSpinSpeed !== undefined ) {
                this.applySpinSpeed( this._restoreSpinSpeed );
            }

            this._forcedTurbo = false;
            this._restoreSpinSpeed = undefined;
        }

        private triggerSpinIfPossible(): void {
            if ( this.isIntroScreenActive() ) {
                return;
            }
            if ( this.isFeatureBuyMenuActive() ) {
                return;
            }
            if ( this.isFreeSpinsChoiceMenuActive() ) {
                return;
            }
            if ( this._interruptedWinPresentation ) {
                return;
            }
            const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            if ( gamePlayable && !isSpinning ) {
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.TAP_TO_SPIN );
            }
        }

        private startContinuousSpinTimer(): void {
            if ( !this._continuousSpin ) {
                return;
            }
            this.stopContinuousSpinTimer();
            this._continuousSpinTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_ContinuousSpin",
                this._continuousSpinIntervalSeconds,
                this.onContinuousSpinTick.bind( this )
            );
        }

        private stopContinuousSpinTimer(): void {
            if ( this._continuousSpinTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._continuousSpinTimerName );
                this._continuousSpinTimerName = undefined;
            }
        }

        private onContinuousSpinTick(): void {
            this._continuousSpinTimerName = undefined;
            
            // Don't continue spinning if Feature Buy menu is active
            if ( this.isFeatureBuyMenuActive() ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
                return;
            }
            if ( this.isFreeSpinsChoiceMenuActive() ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
                return;
            }
            
            const isKeyStillHeld = this._isHoldActive && 
                                    ( this._currentKeyCode === KeyboardSpinControllerBehavior.SPACE_KEY ||
                                      this._currentKeyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) &&
                                    this._continuousSpin;
            
            if ( !isKeyStillHeld ) {
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
                return;
            }
            
            // If we're waiting for win value display, just continue the timer
            // The actual spin triggering will be handled by onSpinStop() or onWinValueDisplayWaitComplete()
            if ( this._waitingForWinValueDisplay ) {
                this.startContinuousSpinTimer();
                return;
            }
            
            // If paused for big win, just continue the timer
            if ( this._isPausedForBigWin ) {
                this.startContinuousSpinTimer();
                return;
            }
            
            // Check if currently spinning - if so, just continue the timer
            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            if ( isSpinning ) {
                this.startContinuousSpinTimer();
                return;
            }
            
            // If we get here, we're not spinning and not waiting for win value
            // Trigger the next spin and continue the timer
            this.triggerSpinIfPossible();
            this.startContinuousSpinTimer();
        }

        private startSkipTimer(): void {
            if ( this._currentKeyCode === undefined || this._skipTimerName !== undefined ) {
                return;
            }
            this.clearSkipTimer();
            this._skipTriggered = false;
            this._skipTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_SkipTimer",
                this._skipThresholdSeconds,
                this.onSkipTimerElapsed.bind( this )
            );
        }

        /**
         * Returns the current spin tier based on GameData flags.
         */
        private getCurrentSpinSpeed(): Zen.Slots.SpinSpeed {
            const isTurbo = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN );
            if ( isTurbo ) {
                return Zen.Slots.SpinSpeed.TURBO;
            }

            const isQuick = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_QUICK_SPIN );
            if ( isQuick ) {
                return Zen.Slots.SpinSpeed.QUICK;
            }

            return Zen.Slots.SpinSpeed.NORMAL;
        }

        /**
         * Applies/clears QUICK_SPIN / TURBO_SPIN toggles and broadcasts messages.
         */
        private applySpinSpeed( speed: Zen.Slots.SpinSpeed ): void {
            const quick = ( speed === Zen.Slots.SpinSpeed.QUICK );
            const turbo = ( speed === Zen.Slots.SpinSpeed.TURBO );

            this.setSpinToggle( Zen.Slots.SystemSettingData.QUICK_SPIN, quick,
                quick ? Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED : Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED );
            this.setSpinToggle( Zen.Slots.SystemSettingData.TURBO_SPIN, turbo,
                turbo ? Zen.Slots.SettingsMessage.TURBO_SPIN_ENABLED : Zen.Slots.SettingsMessage.TURBO_SPIN_DISABLED );
        }

        /**
         * Helper to set a system setting and post the associated SettingsMessage.
         */
        private setSpinToggle( dataKey: string, value: boolean, message: string ): void {
            const current = Zen.DataManager.getValue<boolean>( dataKey );
            if ( current === value ) {
                return;
            }
            Zen.DataManager.setValue( dataKey, value );
            Zen.Message.postPriority( message );
        }

        /**
         * If a blocking dialog is visible, closes it and remembers to spin afterward.
         */
        private tryConfirmDialogs(): boolean {
            const dialogOpen =
                Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.IS_UI_BLOCKED ) ||
                Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED );

            if ( !dialogOpen ) {
                return false;
            }

            Zen.Message.postPriority( ConsoleDialogs.MESSAGES.CloseAllDialogs );
            Zen.Message.postPriority( Zen.Slots.FreeGamesMessage.CLOSE_ALL_DIALOGS );
            this._awaitingPostDialogSpin = true;
            this.triggerSpinIfPossible();
            return true;
        }

        /**
         * Returns true if the key is Space or Enter.
         */
        private isSupportedKey( keyCode: number ): boolean {
            return keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ||
                keyCode === KeyboardSpinControllerBehavior.ENTER_KEY;
        }

        /**
         * Whether a win presentation is currently active.
         */
        private isWinPresentationActive(): boolean {
            return Boolean( Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.WIN_PRESENTATION_ACTIVE ) ||
                Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE ) );
        }

        /**
         * Forces the current win presentation to finish and shows the full win amount.
         */
        private interruptWinPresentation(): void {
            if ( this._skipTriggered ) {
                return;
            }
            this._skipTriggered = true;

            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
              Zen.Slots.SlotData.SPIN_RESULT
            );
            const winAmount = spinResult?.winAmount ?? 0;
            if (winAmount > 0) {
              Zen.Message.postPriority(
                Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN,
                winAmount
              );
            }

            Zen.Message.postPriority(
              Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT
            );
        }

        /**
         * Checks if intro screen is active and should block keyboard input.
         * Intro screen only appears in base game, not in free spins.
         * When refreshing during free spins, INTRO_SCREEN_ACTIVE might be true but intro screen isn't visible,
         * so we check game state to allow keyboard functionality in free spins.
         */
        private isIntroScreenActive(): boolean {
            const dataKeyActive = Zen.DataManager.getValue<boolean>( Game.General.Data.INTRO_SCREEN_ACTIVE ) === true;
            if ( !dataKeyActive ) {
                return false;
            }
            
            // Check if we're in a free spins state
            // Intro screen only appears in base game, so if we're in free spins, don't block keyboard input
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const isInFreeSpinsState = this.isInFreeSpinsState( gameState );
            
            // If in free spins state, intro screen isn't active (even if data key is true)
            // This allows keyboard functionality to work when refreshing during free spins
            if ( isInFreeSpinsState ) {
                return false;
            }
            
            // In base game, use the data key value
            return dataKeyActive;
        }

        /**
         * Returns true for any free-spins lifecycle state where keyboard hold should remain allowed.
         */
        private isInFreeSpinsState( gameState: string ): boolean {
            return gameState === Zen.Slots.GameStates.FREE_SPINS_STARTED ||
                gameState === Zen.Slots.GameStates.SUPER_FREE_SPINS_STARTED ||
                gameState === Zen.Slots.GameStates.MAX_FREE_SPINS_STARTED ||
                gameState === Zen.Slots.GameStates.FREE_SPINS ||
                gameState === Zen.Slots.GameStates.SUPER_FREE_SPINS ||
                gameState === Zen.Slots.GameStates.MAX_FREE_SPINS ||
                gameState === Zen.Slots.GameStates.FREE_SPINS_COMPLETE ||
                gameState === Zen.Slots.GameStates.SUPER_FREE_SPINS_COMPLETE ||
                gameState === Zen.Slots.GameStates.MAX_FREE_SPINS_COMPLETE;
        }

        /**
         * In free spins, only Space should trigger hold-to-turbo. Enter remains supported elsewhere.
         */
        private isHoldTurboKeyAllowed( keyCode: number ): boolean {
            if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                return true;
            }

            // if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
            //     const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            //     return !this.isInFreeSpinsState( gameState );
            // }

            return false;
        }

        /**
         * Checks if the Feature Buy menu is currently active.
         */
        private isFeatureBuyMenuActive(): boolean {
            const menuActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_MENU_ACTIVE );
            const confirmationActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE );
            return menuActive === true || confirmationActive === true;
        }

        /**
         * Checks if the Free Spins Choice menu is currently active.
         */
        private isFreeSpinsChoiceMenuActive(): boolean {
            const menuActive = Zen.DataManager.getValue<boolean>( "Game.FreeSpinsOptionMenu.Data.ACTIVE" );
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const isFreeSpinsChoiceState = gameState === Game.GameStates.FREE_SPINS_CHOICE || 
                                           gameState === Game.GameStates.FREE_SPINS_CHOICE_STARTED;
            return menuActive === true || isFreeSpinsChoiceState;
        }

        /**
         * Handles Enter key press in Feature Buy context.
         */
        private onFeatureBuyEnterPressed(): boolean {
            this._enterPressedWithFeatureBuyActive = true;
            this._currentKeyCode = undefined;
            return true;
        }

        /**
         * Handles Feature Buy action (selection or confirmation).
         */
        private onFeatureBuyAction(): boolean {
            this._enterPressedWithFeatureBuyActive = true;
            return true;
        }

        private handleIntroScreenSkip( event?: KeyboardEvent, wasSpaceToSpinEnabled?: boolean, wasEnterToSpinEnabled?: boolean ): void {
            event?.preventDefault?.();
            event?.stopPropagation?.();
            
            this._introSkipInProgress = true;
            
            const keyCode = event?.keyCode;
            const isSpaceKey = keyCode === KeyboardSpinControllerBehavior.SPACE_KEY;
            const isEnterKey = keyCode === KeyboardSpinControllerBehavior.ENTER_KEY;
            
            const delayTimerName = "DelayIntroCloseMessages";
            Zen.TimerManager.startUniqueTimer( delayTimerName, 0.15, () => {
                Zen.Message.postPriority( "Config.IntroScreen.Operations.DO_CONTINUE" );
                Zen.Message.postPriority( "Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN" );

                Zen.TimerManager.startUniqueTimer( "PostIntroClosedNotification", 0.05, () => {
                    Zen.Message.postPriority( "Config.IntroScreen.Notifications.ON_INTRO_SCREEN_CLOSED" );
                } );

                Zen.TimerManager.startUniqueTimer( "ClearIntroSkipFlag", 0.1, () => {
                    this._introSkipInProgress = false;
                    this._introJustSkipped = false;
                } );
                
                if ( isSpaceKey && wasSpaceToSpinEnabled ) {
                    Zen.TimerManager.startUniqueTimer( "FinalRestoreSpaceToSpin", 0.05, () => {
                        Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN, true );
                        Zen.Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_ENABLED );
                    } );
                }
                
                if ( isEnterKey && wasEnterToSpinEnabled ) {
                    Zen.TimerManager.startUniqueTimer( "FinalRestoreEnterToSpin", 0.05, () => {
                        Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, true );
                        Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_ENABLED );
                    } );
                }
            } );
        }

        /** Big win pause: stop skip timer so grace period is not cut short. */
        private onPauseContinuousSpin(): boolean {
            this._isPausedForBigWin = true;
            this.clearSkipTimer();
            return true;
        }

        private onResumeContinuousSpin(): boolean {
            this._isPausedForBigWin = false;
            if ( this._continuousSpin && this._continuousSpinTimerName === undefined ) {
                this.startContinuousSpinTimer();
            }
            return true;
        }

        /**
         * Gets the win value container to check visibility.
         */
        private getWinValueContainer(): Zen.GameObject | undefined {
            const winNamed = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamed && winNamed.length > 0 ) {
                return winNamed[ 0 ] as Zen.GameObject;
            } else {
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    return master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                }
            }
            return undefined;
        }

        /**
         * Called when count up completes - check if we need to wait for win value display.
         * Uses the same pattern as PauseContinuousSpinOnBigWinBehavior for regular wins.
         */
        private onCountUpComplete( message: Zen.IMessage ): boolean {
            // console.log( "[KeyboardSpinController] onCountUpComplete - Count up completed" );
            
            // Check if forced turbo is active (Space key held for turbo spin)
            const forcedTurboActive: boolean = Zen.DataManager.getValue<boolean>(
                Game.General.Data.FORCED_TURBO_ACTIVE
            ) === true;

            if ( !forcedTurboActive ) {
                // Not in forced turbo mode, no need to pause
                // console.log( "[KeyboardSpinController] onCountUpComplete - Not in forced turbo mode" );
                return true;
            }

            // If already paused for regular win, don't re-trigger
            if ( this._isPausedForRegularWin ) {
                // console.log( "[KeyboardSpinController] onCountUpComplete - Already paused for regular win" );
                return true;
            }

            // Check if there's a win value (but not a big win - big wins are handled by PauseContinuousSpinOnBigWinBehavior)
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            const hasWinAmount = spinResult && spinResult.winAmount && spinResult.winAmount > 0;
            const winAmount = spinResult ? spinResult.winAmount : 0;
            
            // Also check if win value container is visible
            const winContainer = this.getWinValueContainer();
            const hasVisibleWinValue = winContainer && winContainer.isVisible && winContainer.alpha > 0;
            
            // console.log( "[KeyboardSpinController] onCountUpComplete - hasWinAmount:", hasWinAmount, "winAmount:", winAmount, "hasVisibleWinValue:", hasVisibleWinValue );
            
            // Only handle regular wins (not big wins - those are handled by PauseContinuousSpinOnBigWinBehavior)
            // Big wins trigger messages like ON_HIT_15x, so if we get here without those messages, it's a regular win
            if ( ( hasWinAmount || hasVisibleWinValue ) && !this._isPausedForBigWin ) {
                // console.log( "[KeyboardSpinController] onCountUpComplete - REGULAR WIN VALUE DETECTED! Pausing continuous spin and showing win value for 1 seconds" );
                
                // Mark as paused for regular win
                this._isPausedForRegularWin = true;
                this._waitingForWinValueDisplay = true;
                
                // Pause continuous spinning
                this._isPausedForBigWin = true; // Use the same flag to pause
                Zen.Message.postPriority( Zen.Console.KeyboardSpinControllerMessages.PAUSE_CONTINUOUS_SPIN );
                
                // Ensure win value is visible (same pattern as big win behavior)
                this.ensureWinValueVisible();
                
                // Start a continuous visibility check timer to keep win value visible
                this.startWinValueVisibilityCheckTimer();
                
                // Clear any existing wait timer
                this.clearWinValueDisplayWaitTimer();
                
                // Wait 1 seconds before resuming
                // console.log( "[KeyboardSpinController] onCountUpComplete - Starting 1 second wait timer NOW" );
                this._winValueDisplayWaitTimerName = Zen.TimerManager.startUniqueTimer(
                    this.name + "_WinValueDisplayWait",
                    1.0, // 1 seconds delay
                    this.onWinValueDisplayWaitComplete.bind( this )
                );
                // console.log( "[KeyboardSpinController] onCountUpComplete - 1 second wait timer started, timer name:", this._winValueDisplayWaitTimerName );
            } else {
                // console.log( "[KeyboardSpinController] onCountUpComplete - No win value or already paused for big win" );
            }
            
            return true;
        }

        /**
         * Called when win value display starts (for hold turbo mode coordination).
         */
        private onWinValueDisplayStarted( message: Zen.IMessage ): boolean {
            // This will be handled by checking the data value in onContinuousSpinTick
            return true;
        }

        /**
         * Called when win value display wait timer completes.
         * Resumes continuous spinning and hides the win value.
         */
        private onWinValueDisplayWaitComplete(): void {
            // console.log( "[KeyboardSpinController] onWinValueDisplayWaitComplete - 1 second wait timer completed!" );
            this._winValueDisplayWaitTimerName = undefined;
            this._waitingForWinValueDisplay = false;
            this._isPausedForRegularWin = false;
            
            // Stop the visibility check timer
            this.clearWinValueVisibilityCheckTimer();
            
            // Hide win value container
            this.hideWinValueContainer();
            
            // Check if forced turbo is still active before resuming
            const forcedTurboActive: boolean = Zen.DataManager.getValue<boolean>(
                Game.General.Data.FORCED_TURBO_ACTIVE
            ) === true;
            
            // Clear the pause flag
            this._isPausedForBigWin = false;
            
            if ( forcedTurboActive ) {
                // Still in forced turbo mode, resume continuous spinning
                // console.log( "[KeyboardSpinController] onWinValueDisplayWaitComplete - Resuming continuous spin" );
                Zen.Message.postPriority( Zen.Console.KeyboardSpinControllerMessages.RESUME_CONTINUOUS_SPIN );
            } else {
                // Key is no longer held, end hold mode
                // console.log( "[KeyboardSpinController] onWinValueDisplayWaitComplete - Key no longer held, ending hold mode" );
                this._isHoldActive = false;
                this._continuousSpin = false;
                this.endHoldMode();
            }
        }

        /**
         * Clears the win value display wait timer.
         */
        private clearWinValueDisplayWaitTimer(): void {
            if ( this._winValueDisplayWaitTimerName !== undefined ) {
                // console.log( "[KeyboardSpinController] clearWinValueDisplayWaitTimer - Clearing wait timer:", this._winValueDisplayWaitTimerName );
                Zen.TimerManager.stopTimer( this._winValueDisplayWaitTimerName );
                this._winValueDisplayWaitTimerName = undefined;
            }
            if ( this._waitingForWinValueDisplay ) {
                // console.log( "[KeyboardSpinController] clearWinValueDisplayWaitTimer - Clearing waitingForWinValueDisplay flag" );
            }
            this._waitingForWinValueDisplay = false;
            this._isPausedForRegularWin = false;
        }

        /**
         * Ensures the win summary value container stays visible.
         * Same pattern as PauseContinuousSpinOnBigWinBehavior.
         */
        private ensureWinValueVisible(): void {
            let winSummaryContainer: Zen.GameObject | undefined;

            // Try to find winSummaryValueContainer through Entities registry
            const namedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( namedEntities && namedEntities.length > 0 ) {
                winSummaryContainer = namedEntities[ 0 ] as Zen.GameObject;
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    winSummaryContainer = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                }
            }

            if ( winSummaryContainer ) {
                // console.log( "[KeyboardSpinController] ensureWinValueVisible - Making win value visible" );
                // Set visibility on the container itself
                winSummaryContainer.alpha = 1.0;
                winSummaryContainer.isVisible = true;

                // Also ensure child objects are visible (winSummaryValueGameObject)
                const children = winSummaryContainer.children;
                if ( children ) {
                    for ( let i = 0; i < children.length; i++ ) {
                        const child = children[ i ] as Zen.GameObject;
                        if ( child ) {
                            if ( child.name === "winSummaryValueGameObject" ) {
                                // Show the win value text
                                child.alpha = 1.0;
                                child.isVisible = true;
                            } else if ( child.name === "winSummaryTotalWinValueScrim" ) {
                                // Show the scrim for regular wins
                                child.alpha = 0.75;
                                child.isVisible = true;
                            }
                        }
                    }
                }

                // Use setTimeout to re-apply visibility after other behaviors may have hidden it
                setTimeout( () => {
                    if ( winSummaryContainer ) {
                        winSummaryContainer.alpha = 1.0;
                        winSummaryContainer.isVisible = true;
                    }
                }, 0 );
            } else {
                // console.log( "[KeyboardSpinController] ensureWinValueVisible - Win value container not found" );
            }
        }

        /**
         * Explicitly hides the win value container.
         */
        private hideBigWinContainer(): void {
            const winNamedEntities = Zen.Entities.names[ "bigWinContainer" ];
            if ( winNamedEntities && winNamedEntities.length > 0 ) {
                const winContainer = winNamedEntities[ 0 ] as Zen.GameObject;
                if ( winContainer ) {
                    winContainer.alpha = 0.0;
                    winContainer.isVisible = false;
                }
            } else {
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const winContainer = master.getObject( "bigWinContainer" ) as Zen.GameObject;
                    if ( winContainer ) {
                        winContainer.alpha = 0.0;
                        winContainer.isVisible = false;
                    }
                }
            }
        }

        /**
         * When win presentation is interrupted (user click/skip), in turbo or forced turbo: fade out big win + scrim and hide win value.
         */
        private onWinPresentationUserInterrupt( message: Zen.IMessage ): boolean {
            const turboEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN ) === true;
            const forcedTurboActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FORCED_TURBO_ACTIVE ) === true;
            if ( turboEnabled || forcedTurboActive ) {
                Zen.Message.postPriority( "Config.BigWin.Operations.DO_FADE_OUT_IMMEDIATELY" );
                this.clearWinValueDisplayWaitTimer();
                this.clearWinValueVisibilityCheckTimer();
                this.hideWinValueContainer();
                // this.hideBigWinContainer();
            }
            return true;
        }

        /**
         * Explicitly hides the win value container.
         */
        private hideWinValueContainer(): void {
            // console.log( "[KeyboardSpinController] hideWinValueContainer - Hiding win value container" );
            // Hide winSummaryValueContainer
            const winNamedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamedEntities && winNamedEntities.length > 0 ) {
                const winContainer = winNamedEntities[ 0 ] as Zen.GameObject;
                if ( winContainer ) {
                    winContainer.alpha = 0.0;
                    winContainer.isVisible = false;
                }
            } else {
                // Fallback: try through masterGameObject
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    const winContainer = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                    if ( winContainer ) {
                        winContainer.alpha = 0.0;
                        winContainer.isVisible = false;
                    }
                }
            }
        }

        /**
         * Starts a timer that continuously checks and ensures win value visibility during pause.
         */
        private startWinValueVisibilityCheckTimer(): void {
            this.clearWinValueVisibilityCheckTimer();
            // Check every 0.05 seconds to ensure visibility (same as big win behavior)
            this._winValueVisibilityCheckTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_WinValueVisibilityCheck",
                0.05,
                this.onWinValueVisibilityCheckTick.bind( this )
            );
            // console.log( "[KeyboardSpinController] startWinValueVisibilityCheckTimer - Started visibility check timer" );
        }

        /**
         * Called periodically to ensure win value stays visible during pause.
         */
        private onWinValueVisibilityCheckTick(): void {
            this._winValueVisibilityCheckTimerName = undefined;
            if ( this._isPausedForRegularWin && this._winValueDisplayWaitTimerName !== undefined ) {
                // Only ensure visibility if we're still in the pause period
                this.ensureWinValueVisible();
                // Restart the timer to continue checking
                this.startWinValueVisibilityCheckTimer();
            }
        }

        /**
         * Cancels the win value visibility check timer.
         */
        private clearWinValueVisibilityCheckTimer(): void {
            if ( this._winValueVisibilityCheckTimerName !== undefined ) {
                // console.log( "[KeyboardSpinController] clearWinValueVisibilityCheckTimer - Clearing visibility check timer" );
                Zen.TimerManager.stopTimer( this._winValueVisibilityCheckTimerName );
                this._winValueVisibilityCheckTimerName = undefined;
            }
        }

        /**
         * Handles fade-out messages to prevent win value from hiding during pause.
         */
        private onFadeOutMessage( message: Zen.IMessage ): boolean {
            if ( this._isPausedForRegularWin ) {
                // During pause, re-apply visibility to prevent fade-out
                this.ensureWinValueVisible();
                // Don't block the message, just ensure visibility
            }
            return false;
        }

        /**
         * Handles GAME_START_ROUND to prevent win value from hiding during pause period.
         */
        private onGameStartRound( message: Zen.IMessage ): boolean {
            if ( this._isPausedForRegularWin ) {
                // During pause, keep win value visible even when new round starts
                this.ensureWinValueVisible();
                // Don't block the message, just ensure visibility
            }
            return false;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( KeyboardSpinControllerBehaviorConfig, KeyboardSpinControllerBehavior, "consoleKeyboardSpinController" )
    );
}

