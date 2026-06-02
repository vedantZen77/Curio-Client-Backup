module Zen.Slots {

    /**
     * Represents the shape of the parcel for sending SymbolMatrixInputs.REQUEST_MODE_CHANGE.
     */
    export interface IModeChangeRequest {

        /**
         * The string name of the mode to change to.
         */
        mode: string;

        /**
         * (Optional) The string name or array of names of symbol matrices to target for this change.
         */
        symbolMatrixTarget?: string | string[];
    }

    /**
     * A SymbolMatrix model that is responsible for saving the current SymbolMatrix mode,
     * listening for changes of the mode, and providing a means of querying the current mode.
     */
    export class SymbolMatrixSpinModesModel extends BaseSymbolMatrixModel implements ISymbolMatrixModel, IDataProvider {
        private _mode: string;

        /**
         * The mode to use when not overridden by quick conditions (quick spin or quick stop).
         */
        protected _desiredMode: string;

        /**
         * Tracks if quick stop has occurred for the current spin.
         */
        protected _quickStopWasRequested: boolean;

        /**
         * Tracks if quick spin is enabled.
         */
        protected _quickSpinIsActive: boolean;

        /**
         * Tracks if turbo spin is enabled.
         */
        protected _turboSpinIsActive: boolean;

        /**
         * Cast the inherited config parameter to a more specialized type.
         */
        protected _config: ISymbolMatrixSpinModesModelConfig;

        /**
         * The name of this model.
         */
        public name: string;

        /**
         * Creates a SymbolMatrixSymbolSetModel instance.
         */
        public constructor() {
            super();
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._matrix = undefined;

            super.destroy();
        }

        /**
         * Current spin mode.
         */
        public get mode(): string {
            return this._mode;
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelTypes.MODES;
        }

        /**
         * Applies the params for this factory product.
         */
        public applyParams( params: SymbolMatrixModelConfig ): void {
            super.applyParams( params );
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize( matrix: ISymbolMatrix ): void {
            super.initialize( matrix );

            // Register as provider
            Zen.DataManager.registerProvider( this );

            // Subscribe to messages
            this.subscribe( SymbolMatrixInputs.RESET, this.onResetRequested.bind( this ) );
            this.subscribe( SymbolMatrixInputs.REQUEST_MODE_CHANGE, this.onModeChangeRequested.bind( this ) );
            this.subscribe( SymbolMatrixInputs.REQUEST_QUICK_STOP, this.onQuickStopRequested.bind( this ) );
            this.subscribe( SettingsMessage.QUICK_SPIN_ENABLED, this.onQuickSpinEnabled.bind( this ) );
            this.subscribe( SettingsMessage.QUICK_SPIN_DISABLED, this.onQuickSpinDisabled.bind( this ) );
            this.subscribe( SettingsMessage.TURBO_SPIN_ENABLED, this.onTurboSpinEnabled.bind( this ) );
            this.subscribe( SettingsMessage.TURBO_SPIN_DISABLED, this.onTurboSpinDisabled.bind( this ) );

            // If we have custom mode change messages, subscribe to them.
            if ( !ObjectUtilities.isObjectEmpty( this._config.messageToModeConfigMap ) ) {
                for ( const message of Object.keys( this._config.messageToModeConfigMap ) ) {
                    const modeConfig = this._config.messageToModeConfigMap[message];
                    assert( Utilities.exists( modeConfig.allowModeChangeIfQuickSpinIsActive ), `"allowModeChangeIfQuickSpinIsActive" must be configured` );
                    assert( Utilities.exists( modeConfig.allowModeChangeIfQuickStopWasRequested ),
                        `"allowModeChangeIfQuickStopWasRequested" must be configured` );
                    this.subscribe( message, this.onCustomTriggerMode.bind( this, modeConfig ) );
                }
            }

            // Reset to initial state
            this.reset();
        }

        /**
         * Resets the data state. Useful when starting a new round, as flags such as
         * quickStopRequested can be reset.
         */
        public reset(): void {
            this._desiredMode = SymbolMatrixModes.DEFAULT;
            this._quickStopWasRequested = false;

            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const quickSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );

            this._turboSpinIsActive = quickSpinAllowed && turboSpinEnabled;
            this._quickSpinIsActive = quickSpinAllowed && quickSpinEnabled && !this._turboSpinIsActive;

            if ( this._turboSpinIsActive ) {
                this.setMode( SymbolMatrixModes.TURBO_SPIN );
            } else if ( this._quickSpinIsActive ) {
                this.setMode( SymbolMatrixModes.QUICK_SPIN );
            } else {
                this.setMode( SymbolMatrixModes.DEFAULT );
            }
        }

        /**
         * Sets the current mode.
         * @param mode The spin profile mode to change to. May be either a IModeChangeRequest object or string mode name.
         */
        public setMode( mode: IModeChangeRequest | string ): void {

            // If a matrix target was defined, check that this is a target.
            const symbolMatrixTarget: string[] | string = ( mode as IModeChangeRequest ).symbolMatrixTarget;
            if ( symbolMatrixTarget !== undefined ) {

                // If the target is an array of possibilities, make sure this is one of them. Otherwise direct compare as a specific target.
                if ( Array.isArray( symbolMatrixTarget ) && symbolMatrixTarget.indexOf( this._matrix.name ) < 0 ) {
                    return;
                } else if ( this._matrix.name !== symbolMatrixTarget ) {
                    return;
                }
            }

            // Grab the new name of the mode from the passed data, depending on its format.
            const newModeName: string = ( ObjectUtilities.isObject( mode ) ? ( mode as IModeChangeRequest ).mode : ( mode as string ) );

            // If the mode isn't changing, do nothing.
            if ( newModeName === this._mode ) {
                return;
            }

            // The conditions passed. Set the new mode and notify about the change.
            this._mode = newModeName;
            Zen.Message.postPriority( SymbolMatrixInputs.MODE_CHANGED, this._mode );
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of value to retrieve
         * @param param Optional parameter
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {

                case Zen.Slots.SymbolsData.QUICK_STOP_REQUESTED:
                case SymbolMatrixInputs.QUICK_STOP_REQUESTED:
                    value = this._quickStopWasRequested;
                    break;

                case SymbolMatrixInputs.MODE:

                    // If a name was passed, verify this matrix is the one the mode is being requested for.
                    if ( param !== undefined && ( param instanceof String ) && this._matrix.name !== param ) {
                        return undefined;
                    }

                    value = this._mode;
                    break;
            }

            return ( value as T );
        }

        /**
         * Message: New mode started. Attempts to trigger a swap to the custom mode.
         * @param modeConfig The configuration containing the mode to swap to and the options
         */
        protected onCustomTriggerMode( modeConfig: ISymbolMatrixModesModelModeConfig ): boolean {

            // This is creating the dynamic config value each time.  Ideally, this would only happen
            // once at parse time, but the config is used in its raw form as an interface, and doesn't
            // have a proper class with a populateFromJson() function, so that isn't straightforward to do.
            // This isn't called often though, so the overhead isn't a concern.
            this._desiredMode = new DynamicConfigValue<string>( modeConfig.mode ).getValue();

            if ( modeConfig.allowModeChangeIfQuickSpinIsActive || !this.isFastSpinActive() ) {
                if ( modeConfig.allowModeChangeIfQuickStopWasRequested || !this._quickStopWasRequested ) {
                    this.setMode( this._desiredMode );
                }
            }

            return true;
        }

        /**
         * Message: Requested data reset.
         */
        private onResetRequested(): boolean {
            this.reset();
            return true;
        }

        /**
         * Message: User requested quick stop.
         */
        private onQuickStopRequested(): boolean {
            this._quickStopWasRequested = true;
            return true;
        }

        /**
         * Message: Quick spin enabled.
         */
        private onQuickSpinEnabled(): boolean {
            this._quickSpinIsActive = true;
            if ( !this._turboSpinIsActive ) {
                this.setMode( SymbolMatrixModes.QUICK_SPIN );
            }
            return true;
        }

        /**
         * Message: Quick spin disabled.
         */
        private onQuickSpinDisabled(): boolean {
            this._quickSpinIsActive = false;

            if ( this._turboSpinIsActive ) {
                this.setMode( SymbolMatrixModes.TURBO_SPIN );
            } else if ( this._config.allowModeChangeOnQuickSpinDisabled ) {
                this.setMode( this._desiredMode );
            }
            return true;
        }

        /**
         * Message: Turbo spin enabled.
         */
        private onTurboSpinEnabled(): boolean {
            this._turboSpinIsActive = true;
            this.setMode( SymbolMatrixModes.TURBO_SPIN );
            return true;
        }

        /**
         * Message: Turbo spin disabled.
         */
        private onTurboSpinDisabled(): boolean {
            this._turboSpinIsActive = false;

            if ( this._quickSpinIsActive ) {
                this.setMode( SymbolMatrixModes.QUICK_SPIN );
            } else if ( this._config.allowModeChangeOnQuickSpinDisabled ) {
                this.setMode( this._desiredMode );
            }

            return true;
        }

        private isFastSpinActive(): boolean {
            return this._quickSpinIsActive || this._turboSpinIsActive;
        }

        /**
         * Message: Mode change requested.
         */
        private onModeChangeRequested( msg: Zen.IMessage ): boolean {
            this.setMode( msg.parcel );
            return true;
        }
    }
}
