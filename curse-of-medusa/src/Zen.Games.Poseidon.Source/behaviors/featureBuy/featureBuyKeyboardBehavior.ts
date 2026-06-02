/// <reference path="../../messages/transitionMessages.ts" />
/// <reference path="../../enums/gameStates.ts" />

module Game {

    /**
     * Configuration for FeatureBuyKeyboardBehavior (kept for parity with 5 Lions).
     */
    export class FeatureBuyKeyboardBehaviorConfig extends Zen.BaseBehaviorConfig {
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
        }
    }

    /**
     * Handles desktop keyboard controls while the Feature Buy menu is open.
     */
    export class FeatureBuyKeyboardBehavior extends Zen.BaseBehavior {

        private static readonly SELECTION_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_DEPRESSED",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_DEPRESSED",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_DEPRESSED",
        ];

        private static readonly SELECTION_OVER_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_OVER",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_OVER",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_OVER",
        ];

        private static readonly SELECTION_OVER_OFF_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_BUTTON_OVER_OFF",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_BUTTON_OVER_OFF",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_BUTTON_OVER_OFF",
        ];

        private static readonly CONFIRMATION_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_DEPRESSED",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_DEPRESSED",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_DEPRESSED",
        ];

        private static readonly CONFIRMATION_OVER_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_OVER",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_OVER",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_OVER",
        ];

        private static readonly CONFIRMATION_OVER_OFF_MESSAGES: string[] = [
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION0_CONFIRMATION_BUTTON_OVER_OFF",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION1_CONFIRMATION_BUTTON_OVER_OFF",
            "Config.FeatureBuy.Notifications.ON_MENU_FEATURE_BUY_SELECTION2_CONFIRMATION_BUTTON_OVER_OFF",
        ];

        private _isMenuOpen: boolean = false;
        private _isConfirmationMenu: boolean = false;
        private _currentSelectionIndex: number = 0;
        private _previousHoveredIndex: number = -1;
        private _isSummaryActive: boolean = false;

        public constructor( config: FeatureBuyKeyboardBehaviorConfig ) {
            super( config );
        }

        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this.subscribe( "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU", this.onSelectionMenuOpen.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN", this.onConfirmationMenuOpen.bind( this ) );

            this.subscribe( "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU", this.onMenuClosed.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED", this.onMenuClosed.bind( this ) );
            this.subscribe(
                "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_CONFIRMATION_BUTTON_PRESSED",
                () => {
                    // ESC cancel should mimic a UI click sound.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    // Cancellation while in the confirmation sub-menu should return to the selection menu,
                    // not close the whole Feature Buy UI.
                    this._isMenuOpen = true;
                    this._isConfirmationMenu = false;
                    this.updateVisualFeedback();
                    return true;
                }
            );

            this.subscribe(
                "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_CANCEL_BUTTON_PRESSED",
                () => {
                    // ESC cancel while on the selection menu should mimic a UI click sound.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    return this.onMenuClosed();
                }
            );

            // Track all summary screens (free spins and pick bonus)
            this.subscribe( Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_NO_WIN, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_REFRESH_NO_WIN, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_REFRESH, this.onSummaryStart.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_FREE_SPINS_SUMMARY_OUTRO, this.onSummaryEnd.bind( this ) );
            this.subscribe( Transition.Operations.DO_PLAY_PICK_BONUS_SUMMARY_OUTRO, this.onSummaryEnd.bind( this ) );
            this.subscribe( Transition.Operations.DO_TRANSITION_TO_BASE, this.onSummaryEnd.bind( this ) );
            // Also listen for when transitions actually complete to ensure summary flag is reset
            this.subscribe( Transition.Notifications.ON_TRANSITION_TO_BASE_COMPLETED, this.onSummaryEnd.bind( this ) );
            this.subscribe( Transition.Notifications.ON_TRANSITION_FROM_PICK_BONUS_COMPLETED, this.onSummaryEnd.bind( this ) );
            // Listen for GAME_READY message as a fallback to ensure summary flag is reset when game becomes ready
            this.subscribe( Zen.ClientServiceMessage.GAME_READY, this.onSummaryEnd.bind( this ) );
            
            // Check if we're already in a summary state (e.g., on refresh, behavior might initialize after summary messages are posted)
            this.checkAndSetSummaryStateOnInit();

            for ( let i = 0; i < FeatureBuyKeyboardBehavior.SELECTION_MESSAGES.length; i++ ) {
                const message = FeatureBuyKeyboardBehavior.SELECTION_MESSAGES[i];
                this.subscribe( message, () => {
                    this._currentSelectionIndex = i;
                    return true;
                } );
            }

            // Keyboard message hooks from keystroke behaviors
            this.subscribe( "FeatureBuy.Keyboard.NavigateLeft", this.onNavigateLeft.bind( this ) );
            this.subscribe( "FeatureBuy.Keyboard.NavigateRight", this.onNavigateRight.bind( this ) );
            this.subscribe( "FeatureBuy.Keyboard.Enter", this.onKeyDown.bind( this ) );

            // Fallback KEY_DOWN (keystroke behaviors should consume first)
            this.subscribe( Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
        }

        public destroy(): void {
            super.destroy();
        }

        public clone(): Zen.IBehavior {
            return new FeatureBuyKeyboardBehavior( this._config as FeatureBuyKeyboardBehaviorConfig );
        }

        private onSelectionMenuOpen(): boolean {
            this._isMenuOpen = true;
            this._isConfirmationMenu = false;
            this.resetSelectionIndex();
            this.updateVisualFeedback();
            this.closeBetPanelIfOpen();
            return true;
        }

        private onConfirmationMenuOpen(): boolean {
            this._isMenuOpen = true;
            this._isConfirmationMenu = true;
            this.updateVisualFeedback();
            this.closeBetPanelIfOpen();
            return true;
        }

        private onMenuClosed(): boolean {
            this._isMenuOpen = false;
            this._isConfirmationMenu = false;
            this._previousHoveredIndex = -1;
            return true;
        }

        private onNavigateLeft(): boolean {
            if ( !this._isMenuOpen ) {
                return false;
            }
            this.navigateSelections( -1 );
            return true;
        }

        private onNavigateRight(): boolean {
            if ( !this._isMenuOpen ) {
                return false;
            }
            this.navigateSelections( 1 );
            return true;
        }

        private onKeyDown( message: Zen.IMessage ): boolean {
            const event = message?.parcel as KeyboardEvent;
            if ( !( event instanceof KeyboardEvent ) ) {
                return false;
            }

            const keyCode = event.keyCode;

            // ESC cancel while on the buy selection menu closes via escape-dialog stack closeMessages
            // (it does not necessarily emit the cancel button pressed notification).
            // To keep keyboard audio consistent, play the generic UI click sound here.
            if ( keyCode === 27 /* Escape */ ) {
                const menuActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_MENU_ACTIVE ) === true ||
                    Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE ) === true;
                const confirmationActive = Zen.DataManager.getValue<boolean>( Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE ) === true;

                // Only play for the selection menu (not the confirmation sub-menu).
                if ( menuActive && !confirmationActive ) {
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                }
                return false; // Let the escape stack proceed normally.
            }

            // Handle keyboard input to skip summary screens (Space or Enter)
            if ( keyCode === 32 || keyCode === 13 ) {
                // Check if we might be in a summary state even if flag isn't set (refresh case)
                const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
                const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
                const isInCompletionState = gameState === GameStates.BONUS_COMPLETE_BASE_GAME || 
                                            gameState === GameStates.FREE_SPINS_COMPLETE ||
                                            gameState === GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME;
                const mightBeInSummary = isInCompletionState && !gamePlayable && !isSpinning;
                
                // If flag isn't set but we detect summary conditions, set it and handle skip
                if ( !this._isSummaryActive && mightBeInSummary ) {
                    this._isSummaryActive = true;
                }
            }
            
            if ( this._isSummaryActive && ( keyCode === 32 || keyCode === 13 ) ) {
                // Space (32) or Enter (13) pressed during summary screen - skip it
                event.preventDefault?.();
                event.stopPropagation?.();
                Zen.Message.postPriority( Game.General.Notifications.ON_GAME_AREA_CLICKED );
                return true;
            }

            // Tab: open feature buy menu when allowed, or cycle selections if already open.
            // Works in BASE_GAME and transition states that allow Feature Buy (matches triggerFeatureBuyBehaviour allowed states).
            //  - Feature buy is allowed
            //  - Feature buy menu is openable (not during Free Games)
            //  - We are in base game or transition states (BONUS_COMPLETE_BASE_GAME, BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME, FREE_SPINS_COMPLETE)
            if ( keyCode === 9 ) {
                const featureBuyAllowed = Zen.DataManager.getValue<boolean>( Game.General.Data.IS_FEATURE_BUY_ALLOWED );
                const featureBuyMenuOpenable = Zen.DataManager.getValue<boolean>( Game.General.Data.IS_FEATURE_BUY_MENU_OPENABLE );
                const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
                // Allow Feature Buy in BASE_GAME and transition states that allow Feature Buy
                // (matches the states allowed in triggerFeatureBuyBehaviour.ts)
                const isBaseGameOrTransition = gameState === GameStates.BASE_GAME || 
                                               gameState === GameStates.BONUS_COMPLETE_BASE_GAME || 
                                               gameState === GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME ||
                                               gameState === GameStates.FREE_SPINS_COMPLETE;
                const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
                const isSpinning = this.isReelSpinning();
                
                // CRITICAL: Also check IS_FEATURE_BUY_MENU_OPENABLE to block during Free Games
                if ( !featureBuyAllowed || !featureBuyMenuOpenable || !isBaseGameOrTransition || isSpinning || this._isSummaryActive || !gamePlayable ) {
                    // In free spins, during free games, when feature buy is disabled, or game not ready – do nothing
                    return false;
                }

                // Don't allow Feature Buy menu via Tab when autoplay is active
                const isAutoPlayActive = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
                if ( isAutoPlayActive ) {
                    return false;
                }

                event.preventDefault?.();
                event.stopPropagation?.();

                if ( !this._isMenuOpen ) {
                    // Tab-to-open should mimic a UI click sound.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    Zen.Message.postPriority( "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU" );
                } else {
                    // Tab-to-switch options should mimic a UI click sound.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    this.navigateSelections( 1 );
                }
                return true;
            }

            if ( !this._isMenuOpen ) {
                return false;
            }

            // Don't hijack arrows when bet panel is open.
            if ( this.isBetPanelOpen() ) {
                return false;
            }

            if ( this.isReelSpinning() ) {
                event.preventDefault?.();
                event.stopPropagation?.();
                return true;
            }

            if ( keyCode === 13 ) { // Enter
                this.handleEnterKey();
                event.preventDefault?.();
                event.stopPropagation?.();
                return true;
            }

            return false;
        }

        private handleEnterKey(): void {
            const availableSelections = this.getAvailableSelectionIndexes();
            
            if ( availableSelections.length === 0 ) {
                return;
            }

            if ( availableSelections.indexOf( this._currentSelectionIndex ) === -1 ) {
                this._currentSelectionIndex = availableSelections[0];
            }

            if ( this._isConfirmationMenu ) {
                const message = FeatureBuyKeyboardBehavior.CONFIRMATION_MESSAGES[this._currentSelectionIndex];
                if ( message ) {
                    // Keyboard confirmation should mimic a UIButton click,
                    // so generic UI click sounds can play.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    Zen.Message.postPriority( message );
                }
            } else {
                 // SECURITY FIX: Check balance before opening confirmation menu
                const cost = GameUtilities.getFeatureBuyCost(this._currentSelectionIndex);
                const balance = Zen.DataManager.getValue<number>(Zen.Slots.FinancialData.BALANCE);

                if (Zen.Utilities.exists(cost) && Zen.Utilities.exists(balance)) {
                    if (balance < cost) {
                        // Optional: Play an error sound or show a "Not Enough Balance" tooltip here if desired.
                        // For now, we just block the action as requested.
                        return;
                    }
                }
                const message = FeatureBuyKeyboardBehavior.SELECTION_MESSAGES[this._currentSelectionIndex];
                if ( message ) {
                    // Keyboard selection should mimic a UIButton click,
                    // so generic UI click sounds can play.
                    Zen.Message.postPriority( "UIButton::CLICKED" );
                    Zen.Message.postPriority( message );
                }
            }
        }

        private updateVisualFeedback(): void {
            if ( this._previousHoveredIndex >= 0 && this._previousHoveredIndex < 2 ) {
                const overOffMessage = this._isConfirmationMenu
                    ? FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_OFF_MESSAGES[this._previousHoveredIndex]
                    : FeatureBuyKeyboardBehavior.SELECTION_OVER_OFF_MESSAGES[this._previousHoveredIndex];
                if ( overOffMessage ) {
                    Zen.Message.postPriority( overOffMessage );
                }
            }

            if ( this._currentSelectionIndex >= 0 && this._currentSelectionIndex < 2 ) {
                const overMessage = this._isConfirmationMenu
                    ? FeatureBuyKeyboardBehavior.CONFIRMATION_OVER_MESSAGES[this._currentSelectionIndex]
                    : FeatureBuyKeyboardBehavior.SELECTION_OVER_MESSAGES[this._currentSelectionIndex];
                if ( overMessage ) {
                    Zen.Message.postPriority( overMessage );
                }
            }

            this._previousHoveredIndex = this._currentSelectionIndex;
        }

        private resetSelectionIndex(): void {
            const selected = Zen.DataManager.getValue<number>( Game.General.Data.SELECTED_FEATURE_BUY_OPTION );
            if ( typeof selected === "number" && selected >= 0 ) {
                this._currentSelectionIndex = selected;
            } else {
                const available = this.getAvailableSelectionIndexes();
                this._currentSelectionIndex = available.length > 0 ? available[0] : 0;
            }
            this._previousHoveredIndex = -1;
        }

        private navigateSelections( direction: number ): void {
            const availableSelections = this.getAvailableSelectionIndexes();
            if ( availableSelections.length === 0 ) {
                return;
            }

            let currentIndexInList = availableSelections.indexOf( this._currentSelectionIndex );
            if ( currentIndexInList === -1 ) {
                currentIndexInList = 0;
            }

            let nextIndex = currentIndexInList + direction;
            if ( nextIndex < 0 ) {
                nextIndex = availableSelections.length - 1;
            } else if ( nextIndex >= availableSelections.length ) {
                nextIndex = 0;
            }

            const selection = availableSelections[nextIndex];
            this._currentSelectionIndex = selection;
            this.updateVisualFeedback();
        }

        private getAvailableSelectionIndexes(): number[] {
            const indexes: number[] = [];
            const availabilityKeys: string[] = [
                Game.General.Data.IS_FEATURE_BUY_SELECTION0_AVAILABLE,
                Game.General.Data.IS_FEATURE_BUY_SELECTION1_AVAILABLE,
            ];

            for ( let i = 0; i < availabilityKeys.length; i++ ) {
                const key = availabilityKeys[i];
                const isAvailable = Zen.DataManager.getValue<boolean>( key );
                if ( isAvailable !== false ) {
                    indexes.push( i );
                }
            }

            if ( indexes.length === 0 ) {
                indexes.push( 0, 1 );
            }

            return indexes;
        }

        private closeBetPanelIfOpen(): void {
            Zen.Message.postPriority( "HIDE_CONSOLE_BET_PANEL" );
            Zen.Message.postPriority( "HIDE_CONSOLE_MENU" );
        }

        private isReelSpinning(): boolean {
            return Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING ) === true;
        }

        private isBetPanelOpen(): boolean {
            const activePanel = Zen.DataManager.getValue<string>( Zen.Console.ConsoleOptions.ACTIVE_PANEL );
            return activePanel === "bet";
        }

        private onSummaryStart(): boolean {
            this._isSummaryActive = true;
            return false;
        }

        private onSummaryEnd(): boolean {
            this._isSummaryActive = false;
            return false;
        }

        /**
         * Checks if we're already in a summary state on initialization (e.g., on refresh).
         * This handles the case where the behavior initializes after summary messages are posted.
         */
        private checkAndSetSummaryStateOnInit(): void {
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            const gamePlayable = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.GAME_PLAYABLE );
            const isSpinning = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING );
            
            // Check if we're in a state that suggests summary is active
            // Summary screens typically occur when:
            // - Game is not playable and not spinning
            // - We're in a completion state (BONUS_COMPLETE_BASE_GAME, FREE_SPINS_COMPLETE, etc.)
            // On refresh, UI might not be blocked yet, so we check completion state + not playable + not spinning
            const isInCompletionState = gameState === GameStates.BONUS_COMPLETE_BASE_GAME || 
                                        gameState === GameStates.FREE_SPINS_COMPLETE ||
                                        gameState === GameStates.BONUS_COMPLETE_FREE_SPINS_TO_BASE_GAME;
            
            // More lenient check: if we're in completion state and game is not playable and not spinning,
            // we're likely in a summary screen (especially on refresh)
            const mightBeInSummary = isInCompletionState && !gamePlayable && !isSpinning;
            
            if ( mightBeInSummary ) {
                this._isSummaryActive = true;
            }
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( FeatureBuyKeyboardBehaviorConfig, FeatureBuyKeyboardBehavior, "featureBuyKeyboardBehavior" )
    );
}


