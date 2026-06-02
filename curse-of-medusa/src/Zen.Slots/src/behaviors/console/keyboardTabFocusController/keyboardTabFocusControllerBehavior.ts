module Zen.Console {

    export class KeyboardTabFocusControllerBehaviorConfig extends Zen.BaseBehaviorConfig {
        public spinButtonName: string = "Console_Spin_Button";
        public buyButtonName: string = "featureBuyMainButton";
        public buyEnabledDataKey?: string;
        public buyActionMessage: string = "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_BUTTON_PRESSED";
        public focusIndicatorClass: string = "focused";
        public focusScale: number = 1.15;
        public toggleKeyCodes: number[] = [9]; // Tab by default
        public buyButtonFallbackNames: string[] = [
            "featureBuyButtonContainer",
            "featureBuyPositionContainer",
            "featureBuy_MainButton",
            "FeatureBuy_MainButton"
        ];
        public enableHeuristicBuyLookup: boolean = true;
        public keyboardNavigationActiveDataKey: string = "Console.KeyboardNavigation.Active";

        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.spinButtonName = jsonConfiguration.spinButtonName || "Console_Spin_Button";
            this.buyButtonName = jsonConfiguration.buyButtonName || "featureBuyMainButton";
            this.buyEnabledDataKey = jsonConfiguration.buyEnabledDataKey || "Game.General.Data.IS_FEATURE_BUY_ALLOWED";
            this.buyActionMessage = jsonConfiguration.buyActionMessage || "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_BUTTON_PRESSED";
            this.focusIndicatorClass = jsonConfiguration.focusIndicatorClass || "focused";
            this.focusScale = jsonConfiguration.focusScale || 1.15;
            this.toggleKeyCodes = ( jsonConfiguration.toggleKeyCodes as number[] ) || [9];
            this.buyButtonFallbackNames = jsonConfiguration.buyButtonFallbackNames ||
                [
                    "featureBuyButtonContainer",
                    "featureBuyPositionContainer",
                    "featureBuy_MainButton",
                    "FeatureBuy_MainButton"
                ];
            this.enableHeuristicBuyLookup = jsonConfiguration.enableHeuristicBuyLookup !== undefined ?
                jsonConfiguration.enableHeuristicBuyLookup :
                true;
            this.keyboardNavigationActiveDataKey = jsonConfiguration.keyboardNavigationActiveDataKey || "Console.KeyboardNavigation.Active";
        }
    }

    /**
     * Handles Tab focus switching and Space/Enter activation for Spin and Buy buttons.
     */
    export class KeyboardTabFocusControllerBehavior extends Zen.BaseBehavior {
        private static readonly ORIGINAL_SCALE_PROP: string = "__consoleTabFocusOriginalScale";

        private _spinButton: any;
        private _buyButton: any;
        private _focusedButton: any;
        protected _config: KeyboardTabFocusControllerBehaviorConfig;
        private _toggleHandled: boolean = false;
        private _loggedMissingOnce: boolean = false;
        private _autoPlayActive: boolean = false;

        public constructor( parsedConfig: KeyboardTabFocusControllerBehaviorConfig ) {
            super( parsedConfig );
            this._config = parsedConfig;
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
            this.resolveButtons();
            this.logButtonResolution( "initialize" );
            this._focusedButton = undefined;

            // Initialize keyboard navigation as inactive
            Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, false );
            this.sendInitialFocusOffMessages();
            this.clearFocus();

            this.subscribe( Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
            this.subscribe( Zen.SystemMessage.KEY_UP, this.onKeyUp.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Operations.DO_OPEN_FEATURE_BUY_MENU", this.onFeatureBuyMenuOpened.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_SELECTION_MENU_OPEN", this.onFeatureBuyMenuOpened.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_OPENED", this.onFeatureBuyMenuOpened.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Operations.DO_CLOSE_FEATURE_BUY_MENU", this.onFeatureBuyMenuClosed.bind( this ) );
            this.subscribe( "Config.FeatureBuy.Notifications.ON_FEATURE_BUY_MENU_CLOSED", this.onFeatureBuyMenuClosed.bind( this ) );

            // Initialize autoplay state from DataManager in case autoplay is already active
            this._autoPlayActive = Boolean( Zen.DataManager.getValue( Zen.Slots.AutoPlayData.IS_ACTIVE ) );

            this.subscribe( Zen.Slots.AutoPlayMessage.START, this.onAutoPlayStarted.bind( this ) );
            this.subscribe( Zen.Slots.AutoPlayMessage.STOP, this.onAutoPlayStopped.bind( this ) );
            this.subscribe( Zen.Slots.AutoPlayMessage.COMPLETE, this.onAutoPlayStopped.bind( this ) );
        }

        public destroy(): void {
            this.clearFocus();
            // Reset keyboard navigation state on destroy
            Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, false );
            super.destroy();
        }

        private onKeyDown( message: Zen.IMessage ): boolean {
            const event = message.parcel as KeyboardEvent;
            if ( !event ) {
                return false;
            }

            // console.log( `[KeyboardTabFocusController] KeyDown: key=${event.key}, keyCode=${event.keyCode}, altKey=${event.altKey}` );

            if ( !this.ensureButtonsResolved( "keydown" ) ) {
                return false;
            }

            // Check if Alt key is pressed - activate keyboard navigation for focus changes
            // This handles both Alt+Tab and Alt key alone scenarios
            if ( event.altKey ) {
                Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, true );
                // console.log( `[KeyboardTabFocusController] Alt key detected, activating keyboard navigation` );
            }

            const tabFocusAllowed = this.isTabFocusAllowed();
            if ( !tabFocusAllowed && this._focusedButton ) {
                this.deactivateNavigation();
            }

            if ( this.isUiBlocked() ) {
                this.consumeEvent( event );
                this.deactivateNavigation();
                return true;
            }

            if ( this.isEscapeKey( event ) ) {
                // Allow other systems (escape dialog stack, etc.) to react to Escape.
                this.consumeEvent( event, false );
                // Reset keyboard navigation state when Escape is pressed
                Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, false );
                this.clearFocus();
                return true;
            }

            if ( this.isToggleKey( event ) ) {
                if ( this.isUiBlocked() ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                // When feature buy menu is open, ignore tab/alt focus toggling entirely.
                if ( this.isFeatureBuyMenuActive() ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                if ( !tabFocusAllowed ) {
                    this.consumeEvent( event );
                    return true;
                }

                // Don't allow focus changes when reels are spinning
                if ( this.isReelSpinning() ) {
                    this.consumeEvent( event );
                    this.clearFocus();
                    // Reset keyboard navigation state
                    Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, false );
                    return true;
                }

                // console.log( `[KeyboardTabFocusController] Toggle key detected: key=${event.key}, keyCode=${event.keyCode}` );
                this.consumeEvent( event );
                this._toggleHandled = true;
                // Mark keyboard navigation as active when Tab/Alt+Tab is used
                Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, true );
                this.handleTogglePress();
                return true;
            }

            if ( this.isActionKey( event ) && this._focusedButton ) {
                if ( this.isUiBlocked() ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                if ( !tabFocusAllowed ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                // Don't allow action keys when reels are spinning or feature buy menu is open
                if ( this.isReelSpinning() || this.isFeatureBuyMenuActive() ) {
                    this.consumeEvent( event );
                    return true;
                }
                this.consumeEvent( event );
                this.handleActionPress();
                return true;
            }
            return false;
        }

        private onKeyUp( message: Zen.IMessage ): boolean {
            const event = message.parcel as KeyboardEvent;
            if ( !event ) {
                return false;
            }

            if ( !this.ensureButtonsResolved( "keyup" ) ) {
                return false;
            }

            const tabFocusAllowed = this.isTabFocusAllowed();
            if ( !tabFocusAllowed && this._focusedButton ) {
                this.deactivateNavigation();
            }

            if ( this.isToggleKey( event ) && this._toggleHandled ) {
                if ( this.isUiBlocked() ) {
                    this.consumeEvent( event );
                    this._toggleHandled = false;
                    return true;
                }

                if ( !tabFocusAllowed ) {
                    this.consumeEvent( event );
                    this._toggleHandled = false;
                    return true;
                }

                this.consumeEvent( event );
                this._toggleHandled = false;
                return true;
            }

            if ( this.isActionKey( event ) && this._focusedButton ) {
                if ( this.isUiBlocked() ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                if ( !tabFocusAllowed ) {
                    this.consumeEvent( event );
                    this.deactivateNavigation();
                    return true;
                }

                this.consumeEvent( event );
                return true;
            }

            return false;
        }

        private handleTogglePress(): void {
            // If feature buy menu is open, don't move scrim focus; handled by featureBuyKeyboardBehavior.
            if ( this.isFeatureBuyMenuActive() ) {
                this.deactivateNavigation();
                return;
            }

            if ( !this.ensureButtonsResolved( "toggle" ) ) {
                console.warn( "[KeyboardTabFocusController] Buttons not resolved in handleTogglePress" );
                return;
            }

            const focusableButtons = this.getFocusableButtons();
            if ( focusableButtons.length === 0 ) {
                this.deactivateNavigation();
                return;
            }

            if ( focusableButtons.length === 1 ) {
                this.setFocus( focusableButtons[0] );
                return;
            }

            const currentIndex = focusableButtons.indexOf( this._focusedButton );
            const nextIndex = currentIndex === -1 ? 0 : ( currentIndex + 1 ) % focusableButtons.length;
            const nextFocus = focusableButtons[nextIndex];
            this.setFocus( nextFocus );
            this.logFocusedButton( nextFocus );
        }

        private handleActionPress(): void {
            // When feature buy menu is open, let feature buy keyboard handler manage Enter.
            if ( this.isFeatureBuyMenuActive() ) {
                this.deactivateNavigation();
                return;
            }

            if ( !this._focusedButton ) {
                return;
            }

            if ( this._focusedButton === this._buyButton ) {
                if ( !this.isBuyEnabled() ) {
                    this.setFocus( this._spinButton );
                    this.deactivateNavigation();
                    return;
                }
                // Keyboard activation should mimic UIButton click behaviour,
                // so UI click sounds can play (e.g. optionPanelButtonSelect).
                Zen.Message.postPriority( "UIButton::CLICKED", this._focusedButton?.userData );
                if ( this._focusedButton?.name ) {
                    Zen.Message.postPriority( "UIButton::CLICKED:" + this._focusedButton.name, this._focusedButton?.userData );
                }

                Zen.Message.postPriority( this._config.buyActionMessage );
                this.deactivateNavigation();
                return;
            }

            if ( this._focusedButton === this._spinButton ) {
                Zen.Message.postPriority( Zen.Console.SpinButtonMessages.TAP_TO_SPIN );
                this.deactivateNavigation();
            }
        }

        private setFocus( button: any ): void {
            if ( !button ) {
                this.clearFocus();
                return;
            }

            if ( button === this._buyButton && !this.canFocusBuy() ) {
                button = this._spinButton;
                if ( !button ) {
                    this.clearFocus();
                    return;
                }
            }

            if ( this._focusedButton === button ) {
                return;
            }

            // Explicitly remove focus from both buttons first to ensure clean state
            if ( this._spinButton ) {
                this.removeFocusIndicator( this._spinButton );
            }
            if ( this._buyButton ) {
                this.removeFocusIndicator( this._buyButton );
            }
            
            // Set new focus
            this._focusedButton = button;
            this.applyFocusIndicator( button );
        }

        private logFocusedButton( button: any ): void {
            const name = button?.name ?? "none";
            // console.log( "[KeyboardTabFocusController] Focused:", name );
        }

        private ensureButtonsResolved( source: string ): boolean {
            if ( this._spinButton && this._buyButton ) {
                return true;
            }

            const hadSpin = Boolean( this._spinButton );
            const hadBuy = Boolean( this._buyButton );
            const resolved = this.resolveButtons();

            if ( ( hadSpin !== Boolean( this._spinButton ) ) || ( hadBuy !== Boolean( this._buyButton ) ) ) {
                this.logButtonResolution( source );
                this._loggedMissingOnce = !( this._spinButton || this._buyButton );
            } else if ( !resolved && !this._loggedMissingOnce ) {
                this.logButtonResolution( source );
                this._loggedMissingOnce = true;
            }

            return resolved;
        }

        private resolveButtons(): boolean {
            if ( !this._spinButton ) {
                this._spinButton = this.findButtonByNames( [this._config.spinButtonName] );
            }

            if ( !this._buyButton ) {
                const buyCandidates = [
                    this._config.buyButtonName,
                    ...( this._config.buyButtonFallbackNames || [] )
                ].filter( Boolean );
                this._buyButton = this.findButtonByNames( buyCandidates );

                if ( !this._buyButton && this._config.enableHeuristicBuyLookup ) {
                    this._buyButton = this.findFeatureBuyButtonByHeuristic();
                }
            }

            return Boolean( this._spinButton || this._buyButton );
        }

        private findButtonByNames( names: string[] ): any {
            for ( const name of names ) {
                const found = this.findButtonByName( name );
                if ( found ) {
                    return found;
                }
            }
            return undefined;
        }

        private findFeatureBuyButtonByHeuristic(): any {
            const predicate = ( node: any ) => {
                if ( !node ) {
                    return false;
                }
                const name = ( node.name as string )?.toLowerCase?.();
                if ( !name ) {
                    return false;
                }
                if ( name.indexOf( "feature" ) === -1 || name.indexOf( "buy" ) === -1 ) {
                    return false;
                }
                if ( name.indexOf( "locked" ) !== -1 ) {
                    return false;
                }

                const clickMessage = ( node as any )._clickMessage || ( node as any ).clickMessage;
                if ( clickMessage && clickMessage !== this._config.buyActionMessage ) {
                    return false;
                }

                const hasHitArea = Boolean( ( node as any ).hitSourceDisplayComponent || ( node as any ).components?.length );
                const looksLikeButton = typeof ( node as any ).trigger === "function" ||
                    typeof ( node as any ).postClickMessages === "function" ||
                    name.indexOf( "button" ) !== -1 ||
                    hasHitArea;

                return looksLikeButton;
            };

            const found = this.findButtonByPredicate( predicate );
            if ( found ) {
                // console.log( "[KeyboardTabFocusController] (heuristic) Using buy button:", found.name );
            }
            return found;
        }

        private findButtonByPredicate( predicate: ( node: any ) => boolean ): any {
            for ( const root of this.getSearchRoots() ) {
                const found = this.findButtonRecursiveByPredicate( root, predicate );
                if ( found ) {
                    return found;
                }
            }
            return undefined;
        }

        private findButtonByName( name: string ): any {
            if ( !name ) {
                return undefined;
            }
            for ( const root of this.getSearchRoots() ) {
                const found = this.findButtonRecursive( root, name );
                if ( found ) {
                    return found;
                }
            }

            const master = Zen.Engine?.masterGameObject;
            if ( master && typeof master.getObject === "function" ) {
                const foundFromMaster = master.getObject( name );
                if ( foundFromMaster ) {
                    return foundFromMaster;
                }
            }
            return undefined;
        }

        private findButtonRecursiveByPredicate( node: any, predicate: ( node: any ) => boolean ): any {
            if ( !node ) {
                return undefined;
            }

            try {
                if ( predicate( node ) ) {
                    return node;
                }
            } catch ( error ) {
                // Ignore predicate errors; just continue searching.
            }

            if ( node.children && node.children.length ) {
                for ( let i = 0; i < node.children.length; i++ ) {
                    const found = this.findButtonRecursiveByPredicate( node.children[i], predicate );
                    if ( found ) {
                        return found;
                    }
                }
            }

            return undefined;
        }

        private getSearchRoots(): any[] {
            const roots: any[] = [];

            const addRoot = ( node: any ) => {
                if ( node && roots.indexOf( node ) === -1 ) {
                    roots.push( node );
                }
            };

            addRoot( this.owner );

            let current: any = this.owningGameObject;
            while ( current ) {
                addRoot( current );
                if ( typeof current.getParent === "function" ) {
                    current = current.getParent();
                } else {
                    current = undefined;
                }
            }

            const master = Zen.Engine?.masterGameObject;
            addRoot( master );

            const activeLevels = ( Zen.LevelManager?.getActiveLevels?.() ) || [];
            for ( const level of activeLevels ) {
                addRoot( ( level as any )?.root );
            }

            return roots;
        }

        private deactivateNavigation(): void {
            this.clearFocus();
            Zen.DataManager.setValue<boolean>( this._config.keyboardNavigationActiveDataKey, false );
        }

        private logButtonResolution( source: string ): void {
            const spinName = this._spinButton?.name ?? "missing";
            const buyName = this._buyButton?.name ?? "missing";
            // console.log( `[KeyboardTabFocusController] (${source}) spin=${spinName} buy=${buyName}` );
        }

        private clearFocus(): void {
            if ( this._spinButton ) {
                this.removeFocusIndicator( this._spinButton );
            }
            if ( this._buyButton ) {
                this.removeFocusIndicator( this._buyButton );
            }
            this._focusedButton = undefined;
            // Keep keyboard navigation active even when focus is cleared, so scrims can still respond
            // Only reset when explicitly needed (e.g., on destroy or Escape key)
        }

        private sendInitialFocusOffMessages(): void {
            Zen.Message.postPriority( "KeyboardFocus:Spin:FocusOff" );
            Zen.Message.postPriority( "KeyboardFocus:Buy:FocusOff" );
        }

        private applyFocusIndicator( button: any ): void {
            const container = this.getButtonContainer( button );
            if ( !container ) {
                return;
            }
            container.addClass?.( this._config.focusIndicatorClass );
            this.animateFocus( container );
            this.postFocusMessage( button, true );
        }

        private removeFocusIndicator( button: any ): void {
            const container = this.getButtonContainer( button );
            if ( !container ) {
                return;
            }
            container.removeClass?.( this._config.focusIndicatorClass );
            this.resetAnimation( container );
            this.postFocusMessage( button, false );
        }

        private animateFocus( container: any ): void {
            if ( !container ) {
                return;
            }
            this.cacheOriginalScale( container );
            const scaleTarget = this._config.focusScale || 1.15;
            if ( container.setScale ) {
                container.setScale( scaleTarget );
            } else if ( container.scale ) {
                container.scale.x = scaleTarget;
                container.scale.y = scaleTarget;
            }
            container.showHalo?.();
        }

        private resetAnimation( container: any ): void {
            if ( !container ) {
                return;
            }
            const scaleProp = KeyboardTabFocusControllerBehavior.ORIGINAL_SCALE_PROP;
            const originalScale = container[scaleProp];
            if ( originalScale ) {
                if ( container.setScale ) {
                    container.setScale( originalScale.x, originalScale.y );
                } else if ( container.scale ) {
                    container.scale.x = originalScale.x;
                    container.scale.y = originalScale.y;
                }
            }
            container.hideHalo?.();
        }

        private cacheOriginalScale( container: any ): void {
            if ( !container ) {
                return;
            }

            const scaleProp = KeyboardTabFocusControllerBehavior.ORIGINAL_SCALE_PROP;
            if ( container[scaleProp] ) {
                return;
            }

            const scale = container.scale;
            container[scaleProp] = {
                x: scale?.x ?? 1,
                y: scale?.y ?? 1
            };
        }

        private getButtonContainer( button: any ): any {
            if ( !button ) {
                return undefined;
            }
            return button.container ?? button;
        }

        private postFocusMessage( button: any, focusOn: boolean ): void {
            if ( !button ) {
                return;
            }

            let messageCode: string;
            const buttonName = button?.name?.toLowerCase() ?? "";
            const spinButtonName = this._spinButton?.name?.toLowerCase() ?? "";
            const buyButtonName = this._buyButton?.name?.toLowerCase() ?? "";
            
            // Use reference comparison first, then fall back to name comparison
            if ( button === this._spinButton || ( buttonName && spinButtonName && buttonName === spinButtonName ) ) {
                messageCode = focusOn ? "KeyboardFocus:Spin:FocusOn" : "KeyboardFocus:Spin:FocusOff";
            } else if ( button === this._buyButton || ( buttonName && buyButtonName && buttonName === buyButtonName ) ) {
                messageCode = focusOn ? "KeyboardFocus:Buy:FocusOn" : "KeyboardFocus:Buy:FocusOff";
            } else {
                // Try to match by checking if button name contains "spin" or "buy"
                if ( buttonName.indexOf( "spin" ) !== -1 ) {
                    messageCode = focusOn ? "KeyboardFocus:Spin:FocusOn" : "KeyboardFocus:Spin:FocusOff";
                } else if ( buttonName.indexOf( "buy" ) !== -1 || buttonName.indexOf( "feature" ) !== -1 ) {
                    messageCode = focusOn ? "KeyboardFocus:Buy:FocusOn" : "KeyboardFocus:Buy:FocusOff";
                }
            }

            if ( messageCode ) {
                // console.log( `[KeyboardTabFocusController] Posting message: ${messageCode} for button: ${button?.name ?? "unknown"}` );
                Zen.Message.postPriority( messageCode );
            } else {
                console.warn( `[KeyboardTabFocusController] No message code for button: ${button?.name ?? "unknown"}, spin=${this._spinButton?.name}, buy=${this._buyButton?.name}` );
            }
        }

        // Tab is the default toggle key for the spin and buy buttons
        // Also handles Alt+Tab (Alt key held while Tab is pressed)
        private isToggleKey( event: KeyboardEvent ): boolean {
            const keyCode = event.keyCode;
            const isTabKey = event.key === "Tab" || keyCode === 9;
            
            // Check if Tab key is pressed (with or without Alt)
            if ( !isTabKey ) {
                // If not Tab, check configured key codes
                if ( this._config.toggleKeyCodes && this._config.toggleKeyCodes.length > 0 ) {
                    const isConfiguredKey = this._config.toggleKeyCodes.indexOf( keyCode ) !== -1;
                    // console.log( `[KeyboardTabFocusController] isToggleKey: keyCode=${keyCode}, configured=${isConfiguredKey}, toggleKeyCodes=${JSON.stringify(this._config.toggleKeyCodes)}` );
                    return isConfiguredKey;
                }
                return false;
            }
            
            // Tab key is pressed - this counts as keyboard navigation whether Alt is held or not
            const hasAlt = event.altKey === true;
            // console.log( `[KeyboardTabFocusController] isToggleKey: Tab detected, altKey=${hasAlt}, keyCode=${keyCode}` );
            return true;
        }

        // Space and Enter are the default action keys for the spin and buy buttons
        private isActionKey( event: KeyboardEvent ): boolean {
            // return event.key === " " || event.key === "Enter" || event.keyCode === 13 || event.keyCode === 32;
            return event.key === "Enter" || event.keyCode === 13;
        }

        // Escape key clears focus
        private isEscapeKey( event: KeyboardEvent ): boolean {
            return event.key === "Escape" || event.keyCode === 27;
        }

        private consumeEvent( event: KeyboardEvent, stopPropagation: boolean = true ): void {
            event.preventDefault?.();
            if ( stopPropagation ) {
                event.stopPropagation?.();
            }
        }

        private isBuyEnabled(): boolean {
            if ( !this._config.buyEnabledDataKey ) {
                return true;
            }
            const value = Zen.DataManager.getValue<boolean>( this._config.buyEnabledDataKey );
            const buyAllowed = value === undefined ? true : value;

            // Disable buy button focus during autoplay
            if ( this._autoPlayActive ) {
                return false;
            }

            return buyAllowed;
        }

        /**
         * Checks if reels are currently spinning.
         * @returns True if reels are spinning, false otherwise.
         */
        private isReelSpinning(): boolean {
            return Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.IS_SPINNING ) === true;
        }

        /**
         * Checks if the feature buy menu is currently active.
         * @returns True if feature buy menu is active, false otherwise.
         */
        private isFeatureBuyMenuActive(): boolean {
            const menuActive = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.FEATURE_BUY_MENU_ACTIVE );
            const confirmationActive = Zen.DataManager.getValue<boolean>( "Game.General.Data.FEATURE_BUY_CONFIRMATION_ACTIVE" );
            return menuActive === true || confirmationActive === true;
        }

        private onFeatureBuyMenuOpened(): boolean {
            // Clear console focus when feature buy opens to prevent scrim/Enter from targeting spin/buy buttons.
            this.clearFocus();
            this.deactivateNavigation();
            return true;
        }

        private onFeatureBuyMenuClosed(): boolean {
            // Reset state when menu closes.
            this.deactivateNavigation();
            return true;
        }

        private onAutoPlayStarted(): boolean {
            this._autoPlayActive = true;
            // Clear focus when autoplay starts to immediately remove focus from buy button if focused
            if ( this._focusedButton === this._buyButton ) {
                this.clearFocus();
            }
            return true;
        }

        private onAutoPlayStopped(): boolean {
            this._autoPlayActive = false;
            return true;
        }

        private isTabFocusAllowed(): boolean {
            const gameState = Zen.DataManager.getValue<string>( Zen.Slots.GameServiceData.GAME_STATE );
            return gameState === Zen.Slots.GameStates.BASE_GAME && !this.isUiBlocked();
        }

        private isUiBlocked(): boolean {
            return Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.IS_UI_BLOCKED ) === true ||
                Zen.DataManager.getValue<boolean>( Game.General.Data.ERROR_ACTIVE ) === true;
        }

        private getFocusableButtons(): any[] {
            if ( this.isFeatureBuyMenuActive() ) {
                return [];
            }
            const buttons: any[] = [];
            if ( this.canFocusBuy() ) {
                buttons.push( this._buyButton );
            }
            if ( this._spinButton ) {
                buttons.push( this._spinButton );
            }
            return buttons;
        }

        private canFocusBuy(): boolean {
            return Boolean( this._buyButton ) && this.isBuyEnabled();
        }

        private findButtonRecursive( node: any, name: string ): any {
            if ( !node ) return undefined;
            if ( node.name === name ) return node;
            if ( node.children && node.children.length ) {
                for ( let i = 0; i < node.children.length; i++ ) {
                    const found = this.findButtonRecursive( node.children[i], name );
                    if ( found ) return found;
                }
            }
            return undefined;
        }

        public clone(): Zen.IBehavior {
            return new KeyboardTabFocusControllerBehavior( this._config );
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(KeyboardTabFocusControllerBehaviorConfig, KeyboardTabFocusControllerBehavior, "consoleKeyboardTabFocusController")
    );
}
