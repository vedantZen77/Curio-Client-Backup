/// <reference path="baseConfig.ts" />

module Zen {

    /**
     * The base configuration for an object which can have its properties changed based on device type and/or mobile 
     * orientation.
     */
    export abstract class OrientableObjectConfig extends BaseConfig implements IOrientableObjectConfig {

        /**
         * Config overrides based on the device type with nested fields to aid in orientation handling for mobile.
         */
        public deviceOverrides: IDeviceOverrides;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( !Zen.Utilities.exists( jsonConfiguration.deviceOverrides ) ) {
                return;
            }

            let localJson = Zen.Utilities.clone( jsonConfiguration.deviceOverrides );
            const deviceType = Zen.DeviceCapabilities.basicDeviceType;

            // If there's a language override for the device, move the language override into the actual.
            // NOTE: This means the language override must be all-inclusive
            const currentLanguage = LocalizationManager.languageCode;
            if ( currentLanguage !== undefined ) {
                let deviceLanguageKey = deviceType + ":" + currentLanguage;
                if ( Zen.Utilities.exists( localJson[deviceLanguageKey] ) ) {
                    localJson[deviceType] = localJson[deviceLanguageKey];
                    delete localJson[deviceLanguageKey];
                }
            }

            // Allow override for config fields based on device type.
            this.deviceOverrides = Zen.Utilities.clone( localJson );

            // Merge properties into the config based on the detected device type.
            let jsonSettings: any = localJson[deviceType];
            if ( Zen.Utilities.exists( jsonSettings ) ) {

                // Clone the device config so we can mess with it below. It may have landscape and portrait fields if 
                // it's the mobile config.
                const deviceConfig: {
                    /** The landscape config */
                    landscape?: any,
                    /** The portrait config */
                    portrait?: any
                } = Zen.Utilities.clone( jsonSettings );

                // Clear out the potential landscape and portrait fields. They're saved in this.deviceOverrides and we 
                // don't want them merged into the top level config.
                delete deviceConfig.landscape;
                delete deviceConfig.portrait;

                ObjectUtilities.deepMerge( jsonConfiguration, deviceConfig, false, false );
            }

            // Warn if mobile overrides contain ONLY portrait or ONLY landscape.
            const mobileOverrides = jsonConfiguration.deviceOverrides.mobile;
            if (
                Zen.Utilities.exists( mobileOverrides ) &&
                (
                    ( Zen.Utilities.exists( mobileOverrides.portrait ) && !Zen.Utilities.exists( mobileOverrides.landscape ) ) ||
                    ( !Zen.Utilities.exists( mobileOverrides.portrait ) && Zen.Utilities.exists( mobileOverrides.landscape ) )
                )
            ) {
                zenDiagnostics.warn(
                    `The deviceOverrides for object "${jsonConfiguration.name ?? ""}" has either landscape or portrait configured ` +
                    "without the other. Both orientations should be explicitly configured with your desired field values for each " +
                    "orientation, otherwise you may experience unexpected behavior."
                );
            }
        }
    }
}