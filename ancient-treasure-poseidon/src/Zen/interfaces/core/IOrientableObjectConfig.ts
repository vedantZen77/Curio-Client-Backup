module Zen {

    /**
     * The schema of the configuration for an object which can have its properties changed based on device type and/or mobile
     * orientation.
     */
    export interface IOrientableObjectConfig {

        /**
         * Config overrides based on the device type with nested fields to aid in orientation handling for mobile.
         */
        deviceOverrides: IDeviceOverrides;
    }
}