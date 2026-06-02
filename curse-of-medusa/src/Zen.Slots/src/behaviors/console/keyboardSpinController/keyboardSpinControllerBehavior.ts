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
        private _forcedQuick: boolean = false;
        private _forcedTurbo: boolean = false;
        private _restoreQuickSpin?: boolean;
        private _restoreTurboSpin?: boolean;
        private _awaitingPostDialogSpin: boolean = false;
        private _skipTriggered: boolean = false;
        private _restoreSpinSpeed?: Zen.Slots.SpinSpeed;
        private _waitingForWinValueDisplay: boolean = false;
        private _winValueDisplayWaitTimerName?: string;
        private _winValueVisibilityCheckTimerName?: string;
        private _isPausedForRegularWin: boolean = false;
        private _isPausedForBigWin: boolean = false;

        private _continuousSpinTimerName?: string;
        private readonly _continuousSpinIntervalSeconds: number = 0.05;
        private _quickStopRequested: boolean = false;
        private _enterPressedWithFeatureBuyActive: boolean = false;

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
            this.subscribe( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT, this.onWinPresentationUserInterrupt.bind( this ) );
            this.subscribe( Zen.Slots.WinPresentationMessage.WIN_INTERRUPT, this.onWinPresentationUserInterrupt.bind( this ) );
            this.subscribe( Zen.Console.KeyboardSpinControllerMessages.PAUSE_CONTINUOUS_SPIN, this.onPauseContinuousSpin.bind( this ) );
            this.subscribe( Zen.Console.KeyboardSpinControllerMessages.RESUME_CONTINUOUS_SPIN, this.onResumeContinuousSpin.bind( this ) );
            this.subscribe( "Game.BigWin.Operations.DO_FADE_OUT", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "Config.BigWin.Operations.DO_FADE_OUT_IMMEDIATELY", this.onFadeOutMessage.bind( this ) );
            this.subscribe( "GAME_START_ROUND", this.onGameStartRound.bind( this ) );
            
            // Subscribe to Feature Buy messages to know when Enter was used for Feature Buy
            this.subscribe( "FeatureBuy.Keyboard.Enter", this.onFeatureBuyEnterPressed.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_DEPRESSED", this.onFeatureBuyAction.bind( this ) );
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

            // Check if summary screen might be active - if so, let FeatureBuyKeyboardBehavior handle Space/Enter for summary skipping.
            // FeatureBuyKeyboardBehavior tracks summary state accurately via message subscriptions and will handle it correctly.
            // Return false to allow message propagation to FeatureBuyKeyboardBehavior.
            const isUIBlocked = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.IS_UI_BLOCKED );
            const freeGamesDialogueDisplayed = Zen.DataManager.getValue<boolean>( Zen.Slots.FreeGamesDataKey.FREEGAMES_IS_DIALOGUE_DISPLAYED );
            const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
            const currentlySpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            
            // If UI is blocked or free games dialogue is displayed, or if game is not playable and not spinning,
            // this might indicate a summary screen is active. Allow FeatureBuyKeyboardBehavior to handle Space/Enter.
            if ( ( isUIBlocked || freeGamesDialogueDisplayed || ( !gamePlayable && !currentlySpinning ) ) && 
                 ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) ) {
                return false;
            }

            // CRITICAL: If flag is already set (from Feature Buy action message), don't process Enter at all
            // This prevents resetting the flag even if menu state check fails
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this._enterPressedWithFeatureBuyActive ) {
                return true;
            }

            // If Enter key is pressed and Feature Buy menu is active, don't process it here at all
            // (let FeatureBuyKeyboardBehavior handle it)
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFeatureBuyMenuActive() ) {
                // Track that Enter was pressed while Feature Buy menu was active
                // This prevents spin from triggering on key up even if menu closes before key up
                this._enterPressedWithFeatureBuyActive = true;
                // IMPORTANT: Return true to indicate we've "handled" this (even though we're ignoring it)
                // This prevents any further processing that might set _currentKeyCode
                return true;
            }
            
            // Reset the flag if Enter key is pressed and Feature Buy menu is not active
            // BUT: Only reset if flag wasn't set by a Feature Buy action message
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && !this.isFeatureBuyMenuActive() && !this._enterPressedWithFeatureBuyActive ) {
                this._enterPressedWithFeatureBuyActive = false;
            }

            // Check SPACE_TO_SPIN setting - if disabled, don't process Space key
            if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                const spaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                if ( !spaceToSpinEnabled ) {
                    return false;
                }
            }

            if ( this._currentKeyCode === keyCode ) {
                return true;
            }

            // CRITICAL: Before setting _currentKeyCode, check if flag is set (Feature Buy action already occurred)
            // If flag is set, don't set _currentKeyCode - this prevents spin on KEY_UP
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this._enterPressedWithFeatureBuyActive ) {
                return true;
            }

            // Double-check Feature Buy menu state before setting _currentKeyCode
            // This prevents race conditions where menu state changes between checks
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFeatureBuyMenuActive() ) {
                this._enterPressedWithFeatureBuyActive = true;
                return true;
            }
            this._currentKeyCode = keyCode;
            this._awaitingPostDialogSpin = false;

            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            if ( isSpinning && !this._quickStopRequested ) {
                this._quickStopRequested = true;
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.QUICK_STOP );
            }

            // Don't try to confirm dialogs if Enter key and Feature Buy menu is active
            // (Feature Buy menu should not be closed by this behavior)
            if ( !( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this.isFeatureBuyMenuActive() ) ) {
                if ( this.tryConfirmDialogs() ) {
                    return true;
                }
            }

            if ( this.isWinPresentationActive() ) {
                this.startSkipTimer();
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

            // If Enter key is released and Feature Buy menu is active, or if Enter was pressed while menu was active,
            // don't process it here (let FeatureBuyKeyboardBehavior handle it)
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                // Check if Feature Buy menu is active or if Enter was used for Feature Buy
                if ( this.isFeatureBuyMenuActive() || this._enterPressedWithFeatureBuyActive ) {
                    // Clear the current key code if it was set, but don't process the key up event
                    if ( this._currentKeyCode === keyCode ) {
                        this._currentKeyCode = undefined;
                        this.stopHoldTimer();
                        this.endHoldMode();
                        this.clearSkipTimer();
                    }
                    // Reset the flag after processing
                    this._enterPressedWithFeatureBuyActive = false;
                    return false;
                }
                // Reset the flag if Enter key is released and Feature Buy menu is not active
                this._enterPressedWithFeatureBuyActive = false;
            }

            // Check SPACE_TO_SPIN setting - if disabled, don't process Space key
            if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                const spaceToSpinEnabled = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
                if ( !spaceToSpinEnabled ) {
                    return false;
                }
            }

            // If current key code doesn't match, or if it was cleared (e.g., by Feature Buy action), don't process
            if ( this._currentKeyCode !== keyCode || this._currentKeyCode === undefined ) {
                return false;
            }

            this.stopHoldTimer();
            this.endHoldMode();
            this.clearSkipTimer();

            this._currentKeyCode = undefined;

            // Trigger spin on key up if it was Space key, or Enter key (when Feature Buy menu is not active)
            // BUT: Never trigger spin if Enter was used for Feature Buy (check flag first)
            if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && this._enterPressedWithFeatureBuyActive ) {
                // Enter was used for Feature Buy, don't trigger spin
                return true;
            }

            if ( this._awaitingPostDialogSpin ) {
                // Only trigger spin if it's Space key, or Enter key when Feature Buy menu is not active
                if ( keyCode === KeyboardSpinControllerBehavior.SPACE_KEY || 
                     ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && !this.isFeatureBuyMenuActive() && !this._enterPressedWithFeatureBuyActive ) ) {
                    this.triggerSpinIfPossible();
                }
                this._awaitingPostDialogSpin = false;
            } else if ( keyCode === KeyboardSpinControllerBehavior.ENTER_KEY && !this.isFeatureBuyMenuActive() && !this._enterPressedWithFeatureBuyActive ) {
                // Enter key released - trigger spin if Feature Buy menu is not active and Enter wasn't used for Feature Buy (works like Spacebar)
                this.triggerSpinIfPossible();
            }

            return true;
        }

        /**
         * Resets quick stop flag when a new spin starts.
         */
        private onSpinStart(): boolean {
            // Reset quick stop flag when new spin starts so it can be triggered again
            this._quickStopRequested = false;
            // Clear win value display wait state when a new spin starts
            if ( this._waitingForWinValueDisplay ) {
                this.clearWinValueDisplayWaitTimer();
            }
            return true;
        }

        /**
         * When hold mode is active and spin stops: wait for count up to complete (onCountUpComplete triggers next spin or pause).
         * Do not trigger next spin here when key is still held; let onCountUpComplete / continuous spin timer handle it.
         */
        private onSpinStop(): boolean {
            if ( this.isFeatureBuyMenuActive() ) {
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
                return true;
            }
            this._isHoldActive = false;
            this._continuousSpin = false;
            this.endHoldMode();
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

        /**
         * Starts the short hold timer that determines when hold mode activates.
         * Works with Space key or Enter key (when Feature Buy menu is not active).
         */
        private startHoldTimer(): void {
            // Only allow turbo spin with Space key, or Enter key when Feature Buy menu is not active
            if ( this._currentKeyCode === KeyboardSpinControllerBehavior.SPACE_KEY ) {
                // Space key always allowed
            } else if ( this._currentKeyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                // Enter key only allowed when Feature Buy menu is not active
                if ( this.isFeatureBuyMenuActive() ) {
                    return;
                }
            } else {
                // Not a supported key for turbo
                return;
            }
            this.stopHoldTimer();
            this._holdTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_HoldTimer",
                this._holdThresholdSeconds,
                this.onHoldThresholdReached.bind( this )
            );
        }

        /**
         * Cancels the hold timer if it's running.
         */
        private stopHoldTimer(): void {
            if ( this._holdTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._holdTimerName );
                this._holdTimerName = undefined;
            }
        }

        /**
         * Enters turbo/continuous mode once the hold threshold is exceeded.
         */
        private onHoldThresholdReached(): void {
            this._holdTimerName = undefined;

            if ( this._currentKeyCode === undefined || this._isHoldActive ) {
                return;
            }

            // Don't enter turbo mode if Feature Buy menu is active
            if ( this.isFeatureBuyMenuActive() ) {
                return;
            }

            this._isHoldActive = true;
            this._continuousSpin = true;

            const previousSpeed = this.getCurrentSpinSpeed();

            const turboSpinEnabled = this.isTurboSpinEnabled();
            this._forcedTurbo = !turboSpinEnabled;
            this._restoreTurboSpin = turboSpinEnabled;
            this.applyTurboSpin( true );
            this._forcedQuick = false;
            this._restoreQuickSpin = undefined;

            Zen.DataManager.setValue(
              Zen.Slots.WinPresentationData.SKIP_BIGWIN_DURING_FORCED_TURBO,
              true,
            );
            Zen.DataManager.setValue(
              Game.General.Data.FORCED_TURBO_ACTIVE,
              true,
            );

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

            if (this._forcedTurbo && this._restoreSpinSpeed !== undefined) {
              this.applySpinSpeed(this._restoreSpinSpeed);
            }

            if ( this._forcedTurbo && this._restoreTurboSpin !== undefined ) {
                this.applyTurboSpin( this._restoreTurboSpin );
            }

            this._forcedQuick = false;
            this._restoreQuickSpin = undefined;
            this._forcedTurbo = false;
            this._restoreTurboSpin = undefined;
            this._restoreSpinSpeed = undefined;
        }

        /**
         * Posts TAP_TO_SPIN if the game is idle and playable.
         * IMPORTANT: Never triggers spin when Feature Buy menu or confirmation is active.
         */
        private triggerSpinIfPossible(): void {
            // CRITICAL: Never trigger spin when Feature Buy menu or confirmation is active
            if ( this.isFeatureBuyMenuActive() ) {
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

            if ( this.isFeatureBuyMenuActive() ) {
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

            // If waiting for win value display, just continue the timer
            if ( this._waitingForWinValueDisplay ) {
                this.startContinuousSpinTimer();
                return;
            }

            // If paused for big win, just continue the timer
            if ( this._isPausedForBigWin ) {
                this.startContinuousSpinTimer();
                return;
            }

            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            if ( isSpinning ) {
                this.startContinuousSpinTimer();
                return;
            }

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
        private isQuickSpinEnabled(): boolean {
            return Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_QUICK_SPIN ) === true;
        }

        /**
         * Returns true if turbo spin is enabled.
         */
        private isTurboSpinEnabled(): boolean {
            return Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN ) === true;
        }

        /**
         * Applies/clears QUICK_SPIN toggle and broadcasts messages.
         */
        private applyQuickSpin( enabled: boolean ): void {
            this.setSpinToggle( Zen.Slots.SystemSettingData.QUICK_SPIN, enabled,
                enabled ? Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED : Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED );
        }

        /**
         * Applies/clears TURBO_SPIN toggle and broadcasts messages.
         */
        private applyTurboSpin( enabled: boolean ): void {
            this.setSpinToggle( Zen.Slots.SystemSettingData.TURBO_SPIN, enabled,
                enabled ? Zen.Slots.SettingsMessage.TURBO_SPIN_ENABLED : Zen.Slots.SettingsMessage.TURBO_SPIN_DISABLED );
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
            Zen.Message.post( message );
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
         * If a blocking dialog is visible, closes it and remembers to spin afterward.
         * IMPORTANT: Never closes Feature Buy menu or triggers spin when Feature Buy is active.
         */
        private tryConfirmDialogs(): boolean {
            // CRITICAL: Never close Feature Buy menu or trigger spin when Feature Buy is active
            if ( this.isFeatureBuyMenuActive() ) {
                return false;
            }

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
         * Checks if the feature buy menu is currently active.
         * @returns True if feature buy menu is active, false otherwise.
         */
        private isFeatureBuyMenuActive(): boolean {
            const menuActive = Zen.DataManager.getValue<boolean>( "Game.General.Data.FEATURE_BUY_MENU_ACTIVE" );
            const confirmationActive = Zen.DataManager.getValue<boolean>( "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE" );
            return menuActive === true || confirmationActive === true;
        }

        /**
         * Called when FeatureBuy.Keyboard.Enter message is received, indicating Enter was used for Feature Buy.
         */
        private onFeatureBuyEnterPressed(): boolean {
            // Mark that Enter was used for Feature Buy, prevent spin on key up
            this._enterPressedWithFeatureBuyActive = true;
            // Clear current key code if it was Enter, so onKeyUp won't process it
            if ( this._currentKeyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                this._currentKeyCode = undefined;
                this.stopHoldTimer();
                this.endHoldMode();
                this.clearSkipTimer();
            }
            return false;
        }

        /**
         * Called when any Feature Buy action is triggered (selection or confirmation).
         */
        private onFeatureBuyAction( message: Zen.IMessage ): boolean {
            // Mark that Enter was used for Feature Buy, prevent spin on key up
            this._enterPressedWithFeatureBuyActive = true;
            // Clear current key code if it was Enter, so onKeyUp won't process it
            if ( this._currentKeyCode === KeyboardSpinControllerBehavior.ENTER_KEY ) {
                this._currentKeyCode = undefined;
                this.stopHoldTimer();
                this.endHoldMode();
                this.clearSkipTimer();
            }
            return false;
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

            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            const winAmount = spinResult?.winAmount ?? 0;
            if ( winAmount > 0 ) {
                Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_UPDATE_WIN, winAmount );
            }

            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT );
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
            }
            const master = Zen.Engine?.masterGameObject;
            if ( master && typeof master.getObject === "function" ) {
                return master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
            }
            return undefined;
        }

        /**
         * Ensures the win summary value container stays visible (same pattern as PauseContinuousSpinOnBigWinBehavior).
         */
        private ensureWinValueVisible(): void {
            let winSummaryContainer: Zen.GameObject | undefined;
            const namedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( namedEntities && namedEntities.length > 0 ) {
                winSummaryContainer = namedEntities[ 0 ] as Zen.GameObject;
            } else {
                const master = Zen.Engine?.masterGameObject;
                if ( master && typeof master.getObject === "function" ) {
                    winSummaryContainer = master.getObject( "winSummaryValueContainer" ) as Zen.GameObject;
                }
            }
            if ( winSummaryContainer ) {
                winSummaryContainer.alpha = 1.0;
                winSummaryContainer.isVisible = true;
                const children = winSummaryContainer.children;
                if ( children ) {
                    for ( let i = 0; i < children.length; i++ ) {
                        const child = children[ i ] as Zen.GameObject;
                        if ( child ) {
                            if ( child.name === "winSummaryValueGameObject" ) {
                                child.alpha = 1.0;
                                child.isVisible = true;
                            } else if ( child.name === "winSummaryTotalWinValueScrim" ) {
                                child.alpha = 0.75;
                                child.isVisible = true;
                            }
                        }
                    }
                }
                setTimeout( () => {
                    if ( winSummaryContainer ) {
                        winSummaryContainer.alpha = 1.0;
                        winSummaryContainer.isVisible = true;
                    }
                }, 0 );
            }
        }

        /**
         * Explicitly hides the win value container.
         */
        private hideWinValueContainer(): void {
            const winNamedEntities = Zen.Entities.names[ "winSummaryValueContainer" ];
            if ( winNamedEntities && winNamedEntities.length > 0 ) {
                const winContainer = winNamedEntities[ 0 ] as Zen.GameObject;
                if ( winContainer ) {
                    winContainer.alpha = 0.0;
                    winContainer.isVisible = false;
                }
            } else {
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
         * Starts a timer that continuously checks and ensures win value visibility during pause.
         */
        private startWinValueVisibilityCheckTimer(): void {
            this.clearWinValueVisibilityCheckTimer();
            this._winValueVisibilityCheckTimerName = Zen.TimerManager.startUniqueTimer(
                this.name + "_WinValueVisibilityCheck",
                0.05,
                this.onWinValueVisibilityCheckTick.bind( this )
            );
        }

        private onWinValueVisibilityCheckTick(): void {
            this._winValueVisibilityCheckTimerName = undefined;
            if ( this._isPausedForRegularWin && this._winValueDisplayWaitTimerName !== undefined ) {
                this.ensureWinValueVisible();
                this.startWinValueVisibilityCheckTimer();
            }
        }

        private clearWinValueVisibilityCheckTimer(): void {
            if ( this._winValueVisibilityCheckTimerName !== undefined ) {
                Zen.TimerManager.stopTimer( this._winValueVisibilityCheckTimerName );
                this._winValueVisibilityCheckTimerName = undefined;
            }
        }

        /**
         * Handles fade-out messages to prevent win value from hiding during pause.
         */
        private onFadeOutMessage( message: Zen.IMessage ): boolean {
            if ( this._isPausedForRegularWin ) {
                this.ensureWinValueVisible();
            }
            return false;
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
         * Handles GAME_START_ROUND to keep win value visible during pause period.
         */
        private onGameStartRound( message: Zen.IMessage ): boolean {
            if ( this._isPausedForRegularWin ) {
                this.ensureWinValueVisible();
            }
            return false;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( KeyboardSpinControllerBehaviorConfig, KeyboardSpinControllerBehavior, "consoleKeyboardSpinController" )
    );
}


