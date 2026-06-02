module Zen.Console {

    export class SpinSpeedButtonBehaviorConfig extends BaseBehaviorConfig {
    }

    /**
     * Handles cycling between normal, quick, and turbo spin speeds when the console
     * quick-spin button is clicked, and keeps the button's selected state in sync with
     * the current speed regardless of where the change originated.
     */
    export class SpinSpeedButtonBehavior extends BaseBehavior {

        private _button: UIToggleButton;

        public constructor( config: SpinSpeedButtonBehaviorConfig ) {
            super( config );
        }

        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this._button = owner as UIToggleButton;

            this.subscribe( "QUICK_SPIN_CLICKED", this.onButtonClicked.bind( this ) );
            this.subscribe( Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED, this.onQuickSpinEnabled.bind( this ) );
            this.subscribe( Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED, this.onQuickSpinDisabled.bind( this ) );
            this.subscribe( Zen.Slots.SettingsMessage.TURBO_SPIN_ENABLED, this.onTurboSpinEnabled.bind( this ) );
            this.subscribe( Zen.Slots.SettingsMessage.TURBO_SPIN_DISABLED, this.onTurboSpinDisabled.bind( this ) );

            this.updateSelection();
        }

        public clone(): IBehavior {
            return new SpinSpeedButtonBehavior( this._config as SpinSpeedButtonBehaviorConfig );
        }

        private onButtonClicked(): boolean {
            this.cycleSpinSpeed();
            return true;
        }

        private onQuickSpinEnabled(): boolean {
            this.syncFromMessage( Zen.Slots.SpinSpeed.QUICK, Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED );
            return true;
        }

        private onQuickSpinDisabled(): boolean {
            const turboEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
            const targetSpeed = turboEnabled ? Zen.Slots.SpinSpeed.TURBO : Zen.Slots.SpinSpeed.NORMAL;
            this.syncFromMessage( targetSpeed, Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED );
            return true;
        }

        private onTurboSpinEnabled(): boolean {
            this.syncFromMessage( Zen.Slots.SpinSpeed.TURBO, Zen.Slots.SettingsMessage.TURBO_SPIN_ENABLED );
            return true;
        }

        private onTurboSpinDisabled(): boolean {
            const quickEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            const targetSpeed = quickEnabled ? Zen.Slots.SpinSpeed.QUICK : Zen.Slots.SpinSpeed.NORMAL;
            this.syncFromMessage( targetSpeed, Zen.Slots.SettingsMessage.TURBO_SPIN_DISABLED );
            return true;
        }

        private syncFromMessage( speed: Zen.Slots.SpinSpeed, suppressedMessage: string ): void {
            this.applySpinSpeed( speed, true, [suppressedMessage] );
        }

        private cycleSpinSpeed(): void {
            const quickSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );

            let nextSpeed: Zen.Slots.SpinSpeed;

            if ( turboSpinEnabled ) {
                nextSpeed = Zen.Slots.SpinSpeed.NORMAL;
            } else if ( quickSpinEnabled ) {
                nextSpeed = Zen.Slots.SpinSpeed.TURBO;
            } else {
                nextSpeed = Zen.Slots.SpinSpeed.QUICK;
            }

            this.applySpinSpeed( nextSpeed );
        }

        private applySpinSpeed( speed: Zen.Slots.SpinSpeed, broadcast: boolean = true, suppressedMessages: string[] = [] ): void {
            const quickSpin = ( speed === Zen.Slots.SpinSpeed.QUICK );
            const turboSpin = ( speed === Zen.Slots.SpinSpeed.TURBO );

            const quickChanged = this.setDataValue( Zen.Slots.SystemSettingData.QUICK_SPIN, quickSpin );
            const turboChanged = this.setDataValue( Zen.Slots.SystemSettingData.TURBO_SPIN, turboSpin );

            if ( broadcast ) {
                if ( quickChanged ) {
                    const message = quickSpin ? Zen.Slots.SettingsMessage.QUICK_SPIN_ENABLED : Zen.Slots.SettingsMessage.QUICK_SPIN_DISABLED;
                    if ( suppressedMessages.indexOf( message ) === -1 ) {
                        Zen.Message.post( message );
                    }
                }

                if ( turboChanged ) {
                    const message = turboSpin ? Zen.Slots.SettingsMessage.TURBO_SPIN_ENABLED : Zen.Slots.SettingsMessage.TURBO_SPIN_DISABLED;
                    if ( suppressedMessages.indexOf( message ) === -1 ) {
                        Zen.Message.post( message );
                    }
                }
            }

            this.updateSelection();
        }

        private setDataValue( dataKey: string, value: boolean ): boolean {
            const currentValue = Zen.DataManager.getValue<boolean>( dataKey );
            if ( currentValue === value ) {
                return false;
            }

            Zen.DataManager.setValue( dataKey, value );
            return true;
        }

        private updateSelection(): void {
            if ( !Utilities.exists( this._button ) ) {
                return;
            }

            const showFastState: boolean =
                Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN ) ||
                Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );

            if ( showFastState ) {
                this._button.select( false );
            } else {
                this._button.deselect( false );
            }
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            SpinSpeedButtonBehaviorConfig,
            SpinSpeedButtonBehavior,
            "consoleSpinSpeedButtonBehavior" )
    );
}


