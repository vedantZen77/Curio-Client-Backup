module Zen {

    /**
     * Provides device and browser detection information.
     */
    export class DeviceInformationProvider implements IDataProvider {

        /**
         * The provider's name
         */
        public readonly name: string;

        public constructor() {
            this.name = "DeviceInformationProvider";
        }

        /**
         * Destroy the container
         */
        public destroy(): void {
            DataManager.unregisterProvider( this );
        }

        /**
         * Get a property value from the data container
         * @param propertyName Property name
         * @param param Additional parameters
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case DeviceInformationData.DEVICE_TYPE:
                    value = DeviceCapabilities.deviceType;
                    break;

                case DeviceInformationData.DEVICE_TYPE_EXTENDED:
                    value = DeviceCapabilities.deviceTypeExtended;
                    break;

                case DeviceInformationData.DEVICE_TYPE_BASIC:
                    value = DeviceCapabilities.basicDeviceType;
                    break;

                case DeviceInformationData.BROWSER:
                    value = DeviceCapabilities.detectedBrowser;
                    break;

                case DeviceInformationData.OS:
                    value = DeviceCapabilities.detectedOperatingSystem;
                    break;

                case DeviceInformationData.IS_LOW_SPEC:
                    value = DeviceCapabilities.isLowSpec;
                    break;

                case DeviceInformationData.ORIENTATION:
                    value = DeviceCapabilities.getDeviceOrientation();
                    break;

                case DeviceInformationData.IS_UC:
                    value = ( DeviceCapabilities.detectedBrowser === Browser.UC );
                    break;
            }

            return ( value as T );
        }
    }

    Zen.DataManager.registerProvider( new DeviceInformationProvider() );
}