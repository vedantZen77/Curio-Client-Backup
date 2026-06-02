module Zen {

    /**
     * Singal type
     */
    export enum SignalType {

        /**
         * Handle Device override signal type. Emitted when a device override is applied to the entity.
         */
        HANDLE_DEVICE_OVERRIDE = "deviceOverride",

        /** On Load signal type. Emitted from when the entity loads. */
        ON_LOAD = "onLoad"
    }
}