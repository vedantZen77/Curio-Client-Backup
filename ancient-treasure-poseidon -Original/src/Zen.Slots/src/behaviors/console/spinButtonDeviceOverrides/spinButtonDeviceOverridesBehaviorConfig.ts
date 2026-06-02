module Zen.Console {

    /**
     * Represents the configuration for an instance of the SpinButtonDeviceOverrideBehaviorConfig class.
     */
    export class SpinButtonDeviceOverridesBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * Spin button index to device overrides
         */
        public spinButtonDeviceOverrides: ISpinButtonDeviceOverrides;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.spinButtonDeviceOverrides ) ) {
                this.spinButtonDeviceOverrides = jsonConfiguration.spinButtonDeviceOverrides;

                if ( Zen.Utilities.exists( this.spinButtonDeviceOverrides.mobile ) ) {
                    if ( this.spinButtonDeviceOverrides.mobile.landscape ) {
                        for ( let spinButtonIndiceTransform of this.spinButtonDeviceOverrides.mobile.landscape ) {
                            if ( spinButtonIndiceTransform.indices === undefined || spinButtonIndiceTransform.indices.length === 0 ) {
                                throw new Error( "SpinButtonDeviceOverrides orientation must define a list of spin button position indices" );
                            }

                            if ( spinButtonIndiceTransform.transform === undefined ) {
                                throw new Error( "SpinButtonDeviceOverrides orientation must define a transform" );
                            }
                        }
                    }

                    if ( this.spinButtonDeviceOverrides.mobile.portrait ) {
                        for ( let spinButtonIndiceTransform of this.spinButtonDeviceOverrides.mobile.portrait ) {
                            if ( spinButtonIndiceTransform.indices === undefined || spinButtonIndiceTransform.indices.length === 0 ) {
                                throw new Error( "SpinButtonDeviceOverrides orientation must define a list of spin button position indices" );
                            }

                            if ( spinButtonIndiceTransform.transform === undefined ) {
                                throw new Error( "SpinButtonDeviceOverrides orientation must define a transform" );
                            }
                        }
                    }
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        SpinButtonDeviceOverridesBehaviorConfig, SpinButtonDeviceOverridesBehavior, "spinButtonDeviceOverrides" ) );

}