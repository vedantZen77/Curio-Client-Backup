module Zen {

    /**
     * Represents the configuration for device overrides. Any behavior or game entity can have a deviceOverrides field 
     * which can be used to modify the config before it is applied to the object. The top-level values from the desktop
     * and mobile fields will be deep merged with the config before it is parsed. The portrait and landscape fields 
     * within the mobile object will not be merged immediately, but instead will be sent to the object when the 
     * orientation changes via its handleDeviceOverride() function.
     */
    export interface IDeviceOverrides {

        /**
         * The overrides for desktop.
         */
        desktop?: any;

        /**
         * The overrides for mobile. Any fields other than "landscape" and "portrait" will act as config overrides at
         * configuration time.
         */
        mobile?: {

            /**
             * Properties to be sent to the object when it changes to landscape orientation. The transform, isVisible,
             * and isActive fields will be handled/applied automatically. Values are received via the object's
             * handleDeviceOverride(deviceOverride: any) method.
             */
            landscape?: any;

            /**
             * Properties to be sent to the object when it changes to portrait orientation. The transform, isVisible,
             * and isActive fields will be handled/applied automatically. Values are received via the object's 
             * handleDeviceOverride(deviceOverride: any) method.
             */
            portrait?: any;
        };
    }
}