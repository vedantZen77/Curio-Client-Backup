module Zen {

    /**
     * Provides basic device and orientation information regarding the current state of the device running the engine.
     */
    export class DeviceInformation {

        /**
         * The type of device the client is being run on, ie. mobile or desktop
         */
        public deviceType: DeviceType;

        /**
         * The current orientation of the device, ie. portrait or landscape
         */
        public orientation: Orientation;

        /**
         * The current orientation of the device in degrees
         */
        public degrees: number;

        /**
         * Creates a new instance of device information using the provided parameters.
         * @param deviceType The type of device.
         * @param orientation The orientation of this device.
         * @param degrees The rotational degrees of orientation of this device.
         */
        public constructor( deviceType: DeviceType, orientation: Orientation, degrees: number ) {
            this.deviceType = deviceType;
            this.orientation = orientation;
            this.degrees = degrees;
        }
    }
}