module Game {

    /**
     * Listens for a configured Continue message; if the configured toggle is checked, saves introSkipped=true to localStorage.
     * Attach this to the root intro screen object so it can find the toggle child by name.
     */
    export class IntroSkipPreferenceBehavior extends Zen.BaseBehavior implements Zen.IMessageHandler {

        public isListening: boolean = true;

        private _continueMessageCode: string;
        private _toggleControlName: string;
        private _spinClickMessageCode: string;
        private _previousSpaceToSpinSetting: boolean = undefined;
        private _previousEnterToSpinSetting: boolean = undefined;
        private _spaceSettingRestored: boolean = false;
        private _enterSettingRestored: boolean = false;
        private _checkboxWasChecked: boolean = false; // Track checkbox state to preserve preference

        public constructor( config: IntroSkipPreferenceBehaviorConfig ) {
            super( config );
            this._continueMessageCode = config.continueMessageCode;
            this._toggleControlName = config.toggleControlName;
            this._spinClickMessageCode = config.spinClickMessageCode;

            if ( !this._continueMessageCode ) {
                this._continueMessageCode = "Config.IntroScreen.Operations.DO_CONTINUE";
            }

            // Initialize checkbox state from localStorage in constructor
            // This ensures the state is available even if intro screen is skipped and never opens
            const existingPreference = Zen.LocalStorageManager.getItem( "introSkipped" );
            this._checkboxWasChecked = existingPreference === "true";

            this.subscribe( this._continueMessageCode, this.onMessage.bind( this ) );
            if ( this._spinClickMessageCode ) {
                this.subscribe( this._spinClickMessageCode, this.onMessage.bind( this ) );
            }
            this.subscribe( "INTRO_SKIP_TOGGLE_ON", this.onToggleOn.bind( this ) );
            this.subscribe( "INTRO_SKIP_TOGGLE_OFF", this.onToggleOff.bind( this ) );
            this.subscribe( "INTRO_SKIP_CHECKBOX_CLICK", this.onCheckboxClick.bind( this ) );
            // Subscribe to both DO_CLOSE_INTRO_SCREEN (immediate) and ON_INTRO_SCREEN_CLOSED (after tween)
            // to ensure SPACE_TO_SPIN is restored regardless of how intro closes (keyboard or mouse)
            this.subscribe( "Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN", this.onIntroScreenClosing.bind( this ) );
            this.subscribe( "Config.IntroScreen.Notifications.ON_INTRO_SCREEN_CLOSED", this.onIntroScreenClosed.bind( this ) );
            // Disable SPACE_TO_SPIN when intro screen opens, not in constructor
            // This ensures that if intro is skipped, SPACE_TO_SPIN is never disabled
            this.subscribe( "Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onIntroScreenOpening.bind( this ) );
        }

        public destroy(): void {
            this.restoreSpaceToSpinSetting();
            this.restoreEnterToSpinSetting();
            super.destroy();
        }

        public onMessage( msg: Zen.IMessage ): boolean {
            if ( this._spinClickMessageCode && msg.code === this._spinClickMessageCode ) {
                return this.onSpinClicked();
            }

            if ( msg.code !== this._continueMessageCode ) {
                return false;
            }

            // When Continue is clicked, preserve the checkbox preference that was set earlier
            // CRITICAL: Always check localStorage FIRST before making any decisions
            // This ensures we never remove a preference that was saved in a previous session
            const currentLocalStorageValue = Zen.LocalStorageManager.getItem( "introSkipped" );
            const localStorageHasTrue = currentLocalStorageValue === "true";
            
            // CRITICAL: If localStorage already has "true", NEVER remove it - preserve user preference
            // This handles the case where preference was set in a previous session/page refresh
            if ( localStorageHasTrue ) {
                // localStorage already has the preference set - preserve it and update tracked state
                // console.log( "[IntroSkip] Preserving existing introSkipped=true from localStorage" );
                this._checkboxWasChecked = true;
                // Ensure it's still set (in case there was any issue)
                Zen.LocalStorageManager.addItem( "introSkipped", "true" );
                // Don't proceed further - just preserve the existing preference
                Zen.DataManager.setValue( Game.General.Data.INTRO_SCREEN_ACTIVE, false );
                this.restoreSpaceToSpinSetting();
                this.restoreEnterToSpinSetting();
                return true;
            }
            
            // Only reach here if localStorage does NOT have "true"
            // Determine if we should save the preference based on checkbox state during this session
            const shouldSkip = this._checkboxWasChecked;

            if ( shouldSkip ) {
                // console.log( "[IntroSkip] Saving introSkipped=true in localStorage" );
                // Checkbox was checked - save the preference
                Zen.LocalStorageManager.addItem( "introSkipped", "true" );
                // Update tracked state to match
                this._checkboxWasChecked = true;
            } else {
                // Checkbox was NOT checked and localStorage doesn't have "true"
                // console.log( "[IntroSkip] Not saving skip preference (toggle was off)" );
                // Remove the key (if it exists) since checkbox is not checked
                Zen.LocalStorageManager.removeItem( "introSkipped" );
                // Update tracked state to match
                this._checkboxWasChecked = false;
            }

            // When Continue is clicked (via mouse or keyboard), immediately restore SPACE_TO_SPIN and ENTER_TO_SPIN
            // and set INTRO_SCREEN_ACTIVE to false so spacebar/Enter works right away
            // This ensures spacebar/Enter functionality works immediately after clicking Continue button
            Zen.DataManager.setValue( Game.General.Data.INTRO_SCREEN_ACTIVE, false );
            this.restoreSpaceToSpinSetting();
            this.restoreEnterToSpinSetting();

            return true;
        }

        private onSpinClicked(): boolean {
            // Use tracked state or check current state to determine if checkbox is checked
            const isChecked = this._checkboxWasChecked || this.isToggleChecked();
            
            if ( !isChecked ) {
                // console.log( "[IntroSkip] Spin clicked but toggle is off; intro remains" );
                return false;
            }

            // console.log( "[IntroSkip] Spin clicked with toggle on - skipping intro" );
            this._checkboxWasChecked = true;
            Zen.LocalStorageManager.addItem( "introSkipped", "true" );
            Zen.Message.postPriority( "Config.IntroScreen.Operations.DO_CONTINUE" );
            Zen.Message.postPriority( "Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN" );
            return false;
        }

        private onToggleOn(): boolean {
            // console.log( "[IntroSkip] Toggle turned on - remembering preference" );
            this._checkboxWasChecked = true;
            Zen.LocalStorageManager.addItem( "introSkipped", "true" );
            return true;
        }

        private onToggleOff(): boolean {
            // console.log( "[IntroSkip] Toggle turned off - removing introSkipped preference" );
            this._checkboxWasChecked = false;
            Zen.LocalStorageManager.removeItem( "introSkipped" );
            return true;
        }

        private onIntroScreenOpening(): boolean {
            // Reset the checkbox tracking state and check if preference exists in localStorage
            const existingPreference = Zen.LocalStorageManager.getItem( "introSkipped" );
            this._checkboxWasChecked = existingPreference === "true";
            
            // Reset the restoration flags when intro screen opens, so they can be restored again when it closes
            this._spaceSettingRestored = false;
            this._enterSettingRestored = false;
            
            // Store the current value and disable SPACE_TO_SPIN when intro screen actually opens (not in constructor)
            // This ensures that if intro is skipped, SPACE_TO_SPIN is never disabled
            this._previousSpaceToSpinSetting = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.SPACE_TO_SPIN );
            if ( this._previousSpaceToSpinSetting ) {
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN, false );
            }
            // Store the current value and disable ENTER_TO_SPIN when intro screen actually opens (not in constructor)
            // This ensures that if intro is skipped, ENTER_TO_SPIN is never disabled
            this._previousEnterToSpinSetting = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.ENTER_TO_SPIN );
            if ( this._previousEnterToSpinSetting ) {
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, false );
            }
            return true;
        }

        private onIntroScreenClosing(): boolean {
            // When intro closes (via mouse or keyboard), preserve the checkbox preference FIRST
            // before posting DO_CONTINUE, to ensure the preference is saved even if onMessage
            // is called before the tracked state is properly set
            const currentLocalStorageValue = Zen.LocalStorageManager.getItem( "introSkipped" );
            if ( this._checkboxWasChecked || currentLocalStorageValue === "true" ) {
                // Ensure preference is saved before continuing
                Zen.LocalStorageManager.addItem( "introSkipped", "true" );
                this._checkboxWasChecked = true;
            }
            
            // When intro closes (via mouse or keyboard), do the same thing as Enter key:
            // 1. Set INTRO_SCREEN_ACTIVE to false immediately
            // 2. Restore SPACE_TO_SPIN and ENTER_TO_SPIN immediately
            // 3. Post DO_CONTINUE message
            // This ensures spacebar/Enter functionality works immediately after intro closes
            Zen.DataManager.setValue( Game.General.Data.INTRO_SCREEN_ACTIVE, false );
            this.restoreSpaceToSpinSetting();
            this.restoreEnterToSpinSetting();
            Zen.Message.postPriority( "Config.IntroScreen.Operations.DO_CONTINUE" );
            return true;
        }

        private onIntroScreenClosed(): boolean {
            // Also restore when close is complete (backup in case onIntroScreenClosing wasn't called)
            this.restoreSpaceToSpinSetting();
            this.restoreEnterToSpinSetting();
            return true;
        }

        private restoreSpaceToSpinSetting(): void {
            if ( this._spaceSettingRestored ) {
                return;
            }
            this._spaceSettingRestored = true;
            // Only restore if we actually disabled it (i.e., intro was shown)
            // If intro was skipped, _previousSpaceToSpinSetting will be undefined and we shouldn't restore
            if ( this._previousSpaceToSpinSetting !== undefined ) {
                // Restore to the value it had before intro opened
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.SPACE_TO_SPIN, this._previousSpaceToSpinSetting );
                // Broadcast the setting change so other behaviors are notified
                // Use postPriority to ensure listeners (keyboard controller etc.)
                // process the change immediately to avoid race conditions.
                if ( this._previousSpaceToSpinSetting ) {
                    Zen.Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_ENABLED );
                } else {
                    Zen.Message.postPriority( Zen.Slots.SettingsMessage.SPACE_TO_SPIN_DISABLED );
                }
            }
        }

        private restoreEnterToSpinSetting(): void {
            if ( this._enterSettingRestored ) {
                return;
            }
            this._enterSettingRestored = true;
            // Only restore if we actually disabled it (i.e., intro was shown)
            // If intro was skipped, _previousEnterToSpinSetting will be undefined and we shouldn't restore
            if ( this._previousEnterToSpinSetting !== undefined ) {
                // Restore to the value it had before intro opened
                Zen.DataManager.setValue( Zen.Slots.SystemSettingData.ENTER_TO_SPIN, this._previousEnterToSpinSetting );
                // Broadcast the setting change so other behaviors are notified
                // Use postPriority to ensure listeners (keyboard controller etc.)
                // process the change immediately to avoid race conditions.
                if ( this._previousEnterToSpinSetting ) {
                    Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_ENABLED );
                } else {
                    Zen.Message.postPriority( Zen.Slots.SettingsMessage.ENTER_TO_SPIN_DISABLED );
                }
            }
        }

        private onCheckboxClick(): boolean {
            // The checkbox posts INTRO_SKIP_CHECKBOX_CLICK when clicked
            // The changePropertiesOnMessage behavior will toggle the visual state
            // We need to check the NEW state (after toggle) to determine if we should save preference
            // Use setTimeout to check state after the behavior has processed the message
            setTimeout( () => {
                const isNowChecked = this.isToggleChecked();
                if ( isNowChecked ) {
                    this.onToggleOn();
                } else {
                    this.onToggleOff();
                }
            }, 0 );
            return true;
        }

        private isToggleChecked(): boolean {
            // First try to check checkbox state by finding the checkbox and checking if ticked component is visible
            let shouldSkip = false;
            try {
                if ( Zen.Utilities.exists( this._toggleControlName ) && Zen.Utilities.exists( this.owner ) ) {
                    const checkbox = this.findCheckboxRecursive( this.owner as any, this._toggleControlName );
                    if ( checkbox ) {
                        // Check if ticked checkbox component is visible
                        const tickedChild = this.findChildByName( checkbox, "checkboxTicked" );
                        if ( tickedChild && tickedChild.components && tickedChild.components.length > 0 ) {
                            const tickedComponent = tickedChild.components[0];
                            if ( tickedComponent && tickedComponent.isVisible !== undefined ) {
                                shouldSkip = tickedComponent.isVisible === true;
                            }
                        }
                    } else {
                        // Fallback: try to find toggle button for backward compatibility
                        const toggle = this.findToggleRecursive( this.owner as any, this._toggleControlName );
                        if ( toggle && (toggle as any).toggled !== undefined ) {
                            shouldSkip = (toggle as any).toggled === true;
                        }
                    }
                }
            } catch ( e ) {
                console.error( "[IntroSkip] Error finding checkbox/toggle:", e );
            }

            return shouldSkip;
        }

        private findCheckboxRecursive( node: any, name: string ): any {
            if ( !node ) { return undefined; }
            if ( node.name === name ) {
                return node;
            }
            if ( node.children && node.children.length ) {
                for ( let i = 0; i < node.children.length; ++i ) {
                    const found = this.findCheckboxRecursive( node.children[i], name );
                    if ( found ) { return found; }
                }
            }
            return undefined;
        }

        private findChildByName( node: any, name: string ): any {
            if ( !node || !node.children ) { return undefined; }
            for ( let i = 0; i < node.children.length; ++i ) {
                if ( node.children[i].name === name ) {
                    return node.children[i];
                }
            }
            return undefined;
        }

        private findToggleRecursive( node: any, name: string ): Zen.UIToggleButton {
            if ( !node ) { return undefined; }
            if ( node.name === name ) {
                return node as Zen.UIToggleButton;
            }
            if ( node.children && node.children.length ) {
                for ( let i = 0; i < node.children.length; ++i ) {
                    const found = this.findToggleRecursive( node.children[i], name );
                    if ( found ) { return found; }
                }
            }
            return undefined;
        }

        public clone(): Zen.IBehavior {
            return new IntroSkipPreferenceBehavior( this._config as IntroSkipPreferenceBehaviorConfig );
        }
    }
}


