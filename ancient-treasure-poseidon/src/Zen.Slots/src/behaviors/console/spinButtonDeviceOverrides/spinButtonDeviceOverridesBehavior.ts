module Zen.Console {

    /**
     * Spin button device overrides behavior. 
     * Used to have specific device overrides for when the spin button, on mobile, is at a specific spin button index
     * This will overwrite mobile device transform overrides defined in the game object config
     */
    export class SpinButtonDeviceOverridesBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Casted config
         */
        protected _config: SpinButtonDeviceOverridesBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SpinButtonDeviceOverridesBehaviorConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( this._config.spinButtonDeviceOverrides !== undefined && this._config.spinButtonDeviceOverrides.mobile !== undefined ) {
                this.owner.registerListener( SignalType.HANDLE_DEVICE_OVERRIDE, this, this.handleDeviceOverride.bind( this ) );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy() {
            super.destroy();

            // Only unregister this behavior's listener if it has the proper configuration
            if ( this.owner !== undefined ) {
                this.owner.unregisterListener( SignalType.HANDLE_DEVICE_OVERRIDE, this );
                this.owner = undefined;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new SpinButtonDeviceOverridesBehavior( this._config as SpinButtonDeviceOverridesBehaviorConfig );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            this.handleSpinButtonDeviceOverride();
        }

        /**
         * Listener for device overridess.
         * @param deviceOverrides The overrides for mobile.
         */
        protected handleDeviceOverride( deviceOverrides: any ) {
            super.handleDeviceOverride( deviceOverrides );
            this.handleSpinButtonDeviceOverride();
        }

        /**
         * Handle device overrides with spin button position changes
         * @param deviceOverrides The device override for mobile
         */
        protected handleSpinButtonDeviceOverride() {

            if ( this._config.spinButtonDeviceOverrides !== undefined && this._config.spinButtonDeviceOverrides.mobile !== undefined ) {

                let spinButtonIndex: number = 0;
                let orientationConfigs: any;

                // Get spin button index based on orientation
                if ( DeviceCapabilities.getDeviceInformation().orientation === Orientation.PORTRAIT ) {
                    spinButtonIndex = Zen.DataManager.getValue<number>( Zen.Slots.SystemSettingData.SPIN_POSITION_PORTRAIT );
                    orientationConfigs = this._config.spinButtonDeviceOverrides.mobile[Orientation.PORTRAIT];

                } else {
                    spinButtonIndex = Zen.DataManager.getValue<number>( Zen.Slots.SystemSettingData.SPIN_POSITION_LANDSCAPE );
                    orientationConfigs = this._config.spinButtonDeviceOverrides.mobile[Orientation.LANDSCAPE];
                }

                this.owningGameObject.transform.copyFrom( this.findTransform( orientationConfigs, spinButtonIndex ) );
            }
        }

        /**
         * Finds the corresponding transform based on index
         * @param orientationConfigs The list of spin button indices to transforms
         * @param spinButtonIndex The spin button index
         */
        private findTransform( orientationConfigs: ISpinButtonIndicesTransform[], spinButtonIndex: number ): Transform {

            let newTransform: Transform;

            for ( let config of orientationConfigs ) {
                for ( let index of config.indices ) {
                    if ( index === spinButtonIndex ) {
                        newTransform = new Transform( config.transform );
                        return newTransform;
                    }
                }
            }

            return undefined;
        }
    }
}