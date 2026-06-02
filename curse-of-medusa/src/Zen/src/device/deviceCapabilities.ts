
/// <reference path="../utils/diagnostics.ts" />
/// <reference path="../utils/queryStringHelper.ts" />
/// <reference path="deviceCapabilityEnums.ts" />
/// <reference types="mobile-detect" />

module Zen {

    // Device names
    const deviceNameIPhone: string = "iPhone";
    const deviceNameIPad: string = "iPad";
    const deviceNameUnknown: string = "Unknown";

    // User agent query strings
    const userAgentOppo: string = "Oppo";
    const userAgentQQ: string = "QQBrowser";
    const userAgentSamsungBrowser: string = "SamsungBrowser";
    const userAgentOpera: string = "Opera";
    const userAgentEdge: string = "Edge";
    const userAgentMSIE: string = "MSIE";
    const userAgentTrident: string = "Trident";
    const userAgentSafari: string = "Safari";
    const userAgentSafariMobile: string = "Mobile Safari";
    const userAgentFirefox: string = "Firefox";
    const userAgentFxi: string = "FxiOS";
    const userAgentChrome: string = "Chrome";
    const userAgentCriOS: string = "CriOS";
    const userAgentUC: string = "UCBrowser";
    const userAgentU: string = "UBrowser";

    // User agent app name query strings
    const appNameMSIE: string = "Microsoft Internet Explorer";
    const appNameNetscape: string = "Netscape";

    /**
     * This class reports client device information and features.
     * Note that we are taking the browser's user agent string to determine what these features are.
     */
    export class DeviceCapabilities {

        private static readonly PROPERTY_FILE: string = "deviceProperties.json";

        private static _autoDetectDone: boolean = false;
        private static _mobileDetect: MobileDetect;
        private static _basicDeviceType: BasicDeviceType;
        private static _deviceType: DeviceType = DeviceType.UNKNOWN;
        private static _deviceTypeExtended: DeviceTypeExtended;

        private static _isLowSpec: boolean;
        private static _detectedOperatingSystemName: string;
        private static _detectedDeviceName: string;
        private static _detectedBrowser: Browser;
        private static _detectedOperatingSystem: OperatingSystem;
        private static _detectedOperatingSystemVersion: number;

        private static _browserDetectInfo: BrowserDetectInformation[] = [];

        /**
         * Default constructor. Marked private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Returns the device type.
         */
        public static get deviceType(): DeviceType {
            return DeviceCapabilities._deviceType;
        }

        /**
         * Returns the extended device type.
         */
        public static get deviceTypeExtended(): DeviceTypeExtended {
            return DeviceCapabilities._deviceTypeExtended;
        }

        /**
         * Returns the basic device type.
         */
        public static get basicDeviceType(): BasicDeviceType {
            return DeviceCapabilities._basicDeviceType;
        }

        /**
         * Returns the detected device name.
         */
        public static get detectedDeviceName(): string {
            return DeviceCapabilities._detectedDeviceName;
        }

        /**
         * Returns the detected browser that is currently running on this device.
         */
        public static get detectedBrowser(): Browser {
            return DeviceCapabilities._detectedBrowser;
        }

        /**
         * Returns the detected operating system on this device.
         */
        public static get detectedOperatingSystem(): OperatingSystem {
            return DeviceCapabilities._detectedOperatingSystem;
        }

        /**
         * Returns the name of the detected operating system on this device.
         */
        public static get detectedOperatingSystemName(): string {
            return DeviceCapabilities._detectedOperatingSystemName;
        }

        /**
         * Returns the version of the detected operating system on this device.
         */
        public static get detectedOperatingSystemVersion(): number {
            return DeviceCapabilities._detectedOperatingSystemVersion;
        }

        /**
         * Indicates if the client device is mobile.
         */
        public static get hasPortraitMode(): boolean {
            return DeviceCapabilities._basicDeviceType === BasicDeviceType.MOBILE;
        }

        /**
         * Gets the browser's user agent string.
         */
        public static get userAgentString(): string {
            return navigator.userAgent;
        }

        /**
         * Gets whether the current device is low-specification. Used to determine when the game should run with reduced settings.
         */
        public static get isLowSpec(): boolean {
            return DeviceCapabilities._isLowSpec;
        }

        /**
         * Performs initialization routines on this device capabilities manager.
         */
        public static initialize(): void {

            if ( DeviceCapabilities._mobileDetect === undefined ) {
                DeviceCapabilities._mobileDetect = new MobileDetect( navigator.userAgent );
            }

            // Some of these are technically not supported, but add it for reporting purposes.
            // UC mobile is low spec, UC desktop is not.
            // TODO: This should probably be loaded from a config file of some kind.
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.UC, [userAgentUC, userAgentU], [], true, true ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.UC, [userAgentUC, userAgentU], [], false ) );

            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.OPPO, [userAgentOppo], [], true ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.QQ, [userAgentQQ], [], true ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.SAMSUNG_NATIVE, [userAgentSamsungBrowser], [], true ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.OPERA, [userAgentOpera], [], true ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.EDGE, [userAgentEdge], [], false ) );

            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.INTERNET_EXPLODER, [userAgentMSIE, userAgentTrident],
                [appNameMSIE, appNameNetscape], false ) );

            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.FIREFOX, [userAgentFirefox, userAgentFxi], [], false ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.CHROME, [userAgentChrome, userAgentCriOS], [], false ) );
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.SAFARI_MOBILE, [userAgentSafariMobile], [], false, true ) );

            // NOTE: The old verison had this as requiring mobile, but this doesn't appear to be correct. This has been changed here.
            DeviceCapabilities._browserDetectInfo.push( new BrowserDetectInformation( Browser.SAFARI, [userAgentSafari], [], false ) );

            // Populate this singleton.
            DeviceCapabilities.autoDetect();

            // If the config for device detection is not yet loaded, set up a listener for it.
            if ( AssetManager.isAssetLoaded( DeviceCapabilities.PROPERTY_FILE ) ) {
                this.onDevicePropertiesLoaded( undefined );
            } else {
                MessagePublisher.subscribe(
                    Zen.AssetManager.Messages.AssetLoaded + ":" + DeviceCapabilities.PROPERTY_FILE,
                    DeviceCapabilities.onDevicePropertiesLoaded
                );
            }
        }

        /**
         * Populate this manager with device detection data once the config has loaded.
         */
        public static onDevicePropertiesLoaded( message: Zen.IMessage ): boolean {

            DeviceCapabilities.detectDevice();

            return true;
        }

        /**
         * Attempt to auto-detect the type of client device the player is running.
         * This information comes from the browser's user agent string.
         */
        public static autoDetect(): void {
            if ( !DeviceCapabilities._autoDetectDone ) {
                DeviceCapabilities.detectDeviceType();
                DeviceCapabilities.detectOperatingSystem();
                DeviceCapabilities.detectBrowser();
                DeviceCapabilities.detectDevice();

                zenDiagnostics.info( "* DeviceCapabilities.DetectedBrowser : " + DeviceCapabilities._detectedBrowser.toString() );
                zenDiagnostics.info( "* DeviceCapabilities.DetectedOS : " + DeviceCapabilities._detectedOperatingSystemName );
                zenDiagnostics.info( "* DeviceCapabilities.DetectedOSVersion : " + DeviceCapabilities._detectedOperatingSystemVersion );
                zenDiagnostics.info( "* DeviceCapabilities.DetectedDevice : " + DeviceCapabilities._detectedDeviceName );
                zenDiagnostics.info( "* DeviceCapabilities.IsLowSpec : " + String( DeviceCapabilities.isLowSpec ) );
                DeviceCapabilities._autoDetectDone = true;
            }
        }

        /**
         * Retrieves information about the current device.
         */
        public static getDeviceInformation(): DeviceInformation {
            let degrees = DeviceCapabilities.getOrientationDegrees();
            let orientation = DeviceCapabilities.getOrientation( degrees );
            return new DeviceInformation( DeviceCapabilities._deviceType, orientation, degrees );
        }

        /**
         * Determines the device orientation from its rotation.
         * @returns The string for the device's orientation.
         */
        public static getDeviceOrientation(): Orientation {
            let degrees = DeviceCapabilities.getOrientationDegrees();
            return DeviceCapabilities.getOrientation( degrees );
        }

        private static getOrientationDegrees(): number {
            let degrees: number = window.orientation as number;

            let w = window.innerWidth;
            let h = window.innerHeight;

            // On occasion simulators (or even devices) report window.orientation incorrectly.
            // If this is the case, orientation must be set manually based on current window size.
            if ( DeviceCapabilities._basicDeviceType === BasicDeviceType.MOBILE ) {
                if ( degrees === undefined ) {
                    degrees = ( w > h ) ? 90 : 0;
                }

                // Always use positive degrees.
                degrees = Math.floor( degrees );
                if ( degrees < 0 ) {
                    degrees += 360;
                }

                if ( w > h ) {
                    if ( degrees % 180 !== 90 ) {
                        degrees = 90;
                    }
                } else {
                    if ( degrees % 180 !== 0 ) {
                        degrees = 0;
                    }
                }
            } else {

                // On desktop landscape is always assumed.
                degrees = 90;
            }

            return degrees;
        }

        private static getOrientation( degrees: number ): Orientation {
            return degrees % 180 === 0 ? Orientation.PORTRAIT : Orientation.LANDSCAPE;
        }

        private static getVersion( key: string ): number {
            return DeviceCapabilities._mobileDetect.version( key );
        }

        private static isType( key: string ): boolean {
            return DeviceCapabilities._mobileDetect.is( key );
        }

        private static isMatch( pattern: string ): boolean {
            return DeviceCapabilities._mobileDetect.match( pattern );
        }

        private static detectDeviceType(): void {
            let isMobile: boolean = Boolean(
                DeviceCapabilities._mobileDetect.phone() ||
                DeviceCapabilities._mobileDetect.tablet()
            );

            if ( ( typeof ( ZenPreloader ) !== "undefined" ) ) {
                switch ( ZenPreloader.Preloader?.deviceType?.toLowerCase() ) {
                    case "mobile":
                    case "tablet":
                        isMobile = true;
                        break;
                    case "desktop":
                        isMobile = false;
                        break;
                }
            }

            if ( isMobile ) {
                if ( DeviceCapabilities._deviceTypeExtended === DeviceTypeExtended.UNKNOWN ||
                    DeviceCapabilities.deviceTypeExtended === DeviceTypeExtended.UNDEFINED ) {
                    DeviceCapabilities._deviceTypeExtended = DeviceTypeExtended.MOBILE_CLIENT;
                }
                DeviceCapabilities._basicDeviceType = BasicDeviceType.MOBILE;
                DeviceCapabilities._detectedDeviceName = "Mobile";
                DeviceCapabilities._deviceType = DeviceCapabilities._mobileDetect.phone() ? DeviceType.PHONE : DeviceType.TABLET;
            } else {
                if ( DeviceCapabilities._deviceTypeExtended === DeviceTypeExtended.UNKNOWN ||
                    DeviceCapabilities.deviceTypeExtended === DeviceTypeExtended.UNDEFINED ) {
                    DeviceCapabilities._deviceTypeExtended = DeviceTypeExtended.DESKTOP_CLIENT;
                }
                DeviceCapabilities._basicDeviceType = BasicDeviceType.DESKTOP;
                DeviceCapabilities._detectedDeviceName = "Desktop";
                DeviceCapabilities._deviceType = DeviceType.DESKTOP;
            }
        }

        private static detectBrowser(): void {
            for ( let i of DeviceCapabilities._browserDetectInfo ) {
                zenDiagnostics.debug( "Criteria: ", i );
                if ( i.meetsCriteria( DeviceCapabilities._basicDeviceType ) ) {
                    DeviceCapabilities._detectedBrowser = i.browser;
                    DeviceCapabilities._isLowSpec = i.isLowSpec;
                    zenDiagnostics.debug( "Browser met criteria: ", i );
                    return;
                }
            }
            zenDiagnostics.debug( "No browser met criteria. Using undefined." );
            DeviceCapabilities._detectedBrowser = Browser.UNDEFINED;
        }

        private static detectOperatingSystem(): void {
            let os = DeviceCapabilities._mobileDetect.os();
            let osVersion: number;

            if ( os === OperatingSystem.IOS || navigator.userAgent.indexOf( OperatingSystem.MACINTOSH ) >= 0 ) {
                if ( DeviceCapabilities.getVersion( deviceNameIPhone ) > 0 ) {
                    DeviceCapabilities._detectedOperatingSystem = OperatingSystem.IOS;

                    osVersion = DeviceCapabilities.getVersion( deviceNameIPhone );

                    DeviceCapabilities._detectedDeviceName += ` (${ deviceNameIPhone })`;
                } else if ( DeviceCapabilities.getVersion( deviceNameIPad ) > 0 ) {
                    DeviceCapabilities._detectedOperatingSystem = OperatingSystem.IOS;

                    osVersion = DeviceCapabilities.getVersion( deviceNameIPad );

                    DeviceCapabilities._detectedDeviceName += ` (${ deviceNameIPad })`;
                } else if ( navigator.userAgent.indexOf( OperatingSystem.MACINTOSH ) >= 0 ) {
                    DeviceCapabilities._detectedOperatingSystem = OperatingSystem.MACINTOSH;
                    DeviceCapabilities._detectedOperatingSystemName = OperatingSystem.MACINTOSH;
                    DeviceCapabilities._detectedDeviceName += " (Mac)";
                } else {
                    DeviceCapabilities._detectedOperatingSystem = OperatingSystem.IOS;

                    osVersion = DeviceCapabilities.getVersion( OperatingSystem.IOS );

                    DeviceCapabilities._detectedDeviceName += ` (Unknown ${ OperatingSystem.IOS })`;
                }
            } else if ( navigator.userAgent.indexOf( OperatingSystem.WINDOWS ) >= 0 ) {
                DeviceCapabilities._detectedOperatingSystem = OperatingSystem.WINDOWS;
                DeviceCapabilities._detectedDeviceName += ` (${ OperatingSystem.WINDOWS })`;
            } else if ( ( navigator.userAgent.indexOf( OperatingSystem.ANDROID ) >= 0 ) || ( os === OperatingSystem.ANDROID_OS ) ) {
                DeviceCapabilities._detectedOperatingSystem = OperatingSystem.ANDROID_OS;

                osVersion = DeviceCapabilities.getVersion( OperatingSystem.ANDROID );

                DeviceCapabilities._detectedDeviceName += ` (${ OperatingSystem.ANDROID })`;
            } else if ( navigator.platform === OperatingSystem.WIN_32 ) {
                DeviceCapabilities._detectedOperatingSystem = OperatingSystem.WIN_32;
                DeviceCapabilities._detectedOperatingSystemName = `${ OperatingSystem.WINDOWS } (${ OperatingSystem.WIN_32 })`;
                DeviceCapabilities._detectedDeviceName += ` (${ OperatingSystem.WIN_32 })`;
            } else {
                DeviceCapabilities._detectedDeviceName += ` (${ deviceNameUnknown })`;
            }

            // Fallbacks
            if ( DeviceCapabilities._detectedOperatingSystem === undefined ) {
                DeviceCapabilities._detectedOperatingSystem = OperatingSystem.UNKNOWN;
            }

            if ( DeviceCapabilities._detectedOperatingSystemName === undefined ) {
                if ( Utilities.exists( os ) ) {
                    DeviceCapabilities._detectedOperatingSystemName = String( os );
                } else {
                    DeviceCapabilities._detectedOperatingSystemName = DeviceCapabilities._detectedOperatingSystem;
                }
            }

            if ( osVersion > 0 ) {
                DeviceCapabilities._detectedOperatingSystemVersion = osVersion;
                DeviceCapabilities._detectedOperatingSystemName += ( " " + String( osVersion ) );
            }
        }

        private static detectDevice(): void {

            try {
                const scrnWidth = window.screen.width;
                const scrnHeight = window.screen.height;
                const pixRatio = Math.round( window.devicePixelRatio );

                // Try to detect the specific iPhone in use by its resolution.
                const isIPhone: boolean = ( DeviceCapabilities.getVersion( deviceNameIPhone ) > 0 );
                const isIPad: boolean = ( DeviceCapabilities.getVersion( deviceNameIPad ) > 0 );
                if (
                    ( DeviceCapabilities._basicDeviceType !== BasicDeviceType.DESKTOP ) &&
                    ( isIPhone || isIPad )
                ) {
                    const ratio = Math.max( scrnWidth, scrnHeight ) / Math.min( scrnWidth, scrnHeight );

                    let detectedDeviceName: string;

                    // tslint:disable: max-line-length
                    /*
                     * Attempt to detect device type by querying WebGL rendering info
                     * References:
                     *      https://51degrees.com/Blog/device-detection-for-apple-iphone-and-ipad
                     *      https://developer.apple.com/library/archive/documentation/DeviceInformation/Reference/iOSDeviceCompatibility/HardwareGPUInformation/HardwareGPUInformation.html
                     *      https://www.anandtech.com/show/6472/ipad-4-late-2012-review/4
                     */
                    // tslint:enable: max-line-length

                    try {
                        const canvas: HTMLCanvasElement = document.createElement( "canvas" );
                        if ( canvas ) {
                            const context: any = ( canvas.getContext( "webgl" ) || canvas.getContext( "experimental-webgl" ) );
                            if ( context ) {
                                const info = context.getExtension( "WEBGL_debug_renderer_info" );
                                if ( info ) {
                                    const renderer: string = String( context.getParameter( info.UNMASKED_RENDERER_WEBGL ) );
                                    switch ( renderer ) {
                                        case "PowerVR SGX 535":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad";
                                            }
                                            break;
                                        case "PowerVR SGX 543":
                                            if ( isIPad ) {
                                                if ( DeviceCapabilities.checkMatchingRatio( ratio, 1024 / 768 ) && ( pixRatio === 1 ) ) {
                                                    detectedDeviceName = "iPad Mini";
                                                } else {
                                                    detectedDeviceName = "iPad 3";
                                                }
                                            }
                                            break;
                                        case "PowerVR SGX 554":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad 4";
                                            }
                                            break;

                                        case "Apple A7 GPU":
                                            detectedDeviceName = ( isIPad ? "iPad Air" : "iPhone 5s" );
                                            break;
                                        case "Apple A8X GPU":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad Air 2";
                                            }
                                            break;
                                        case "Apple A8 GPU": {
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad Mini 4";
                                            } else if (
                                                ( DeviceCapabilities.checkMatchingRatio( ratio, 736 / 414 ) && ( pixRatio === 3 ) ) ||
                                                ( DeviceCapabilities.checkMatchingRatio( ratio, 1920 / 1080 ) )
                                            ) {
                                                detectedDeviceName = "iPhone 6 Plus";
                                            } else {
                                                detectedDeviceName = "iPhone 6";
                                            }
                                            break;
                                        }
                                        case "Apple A9 GPU":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad 5";
                                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 1136 / 640 ) ) {
                                                detectedDeviceName = "iPhone SE (1st Gen)";
                                                DeviceCapabilities._isLowSpec = true;
                                            } else {
                                                detectedDeviceName = "iPhone 6s";
                                            }
                                            break;
                                        case "Apple A10 GPU":
                                            detectedDeviceName = ( isIPad ? "iPad Pro" : "iPhone 7" );
                                            break;
                                        case "Apple A10X GPU":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad Pro 12.9";
                                            }
                                            break;
                                        case "Apple A11 GPU": {
                                            if ( !isIPad ) {
                                                if ( DeviceCapabilities.checkMatchingRatio( ratio, 896 / 414 ) && ( pixRatio === 3 ) ) {
                                                    detectedDeviceName = "iPhone XR";
                                                } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 812 / 375 ) && ( pixRatio === 3 ) ) {
                                                    detectedDeviceName = "iPhone X";
                                                } else {
                                                    detectedDeviceName = "iPhone 8";
                                                }
                                            }
                                            break;
                                        }

                                        case "Apple A12 GPU": {
                                            if ( !isIPad ) {
                                                if ( DeviceCapabilities.checkMatchingRatio( ratio, 896 / 414 ) && ( pixRatio === 3 ) ) {
                                                    detectedDeviceName = "iPhone XS Max";
                                                } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 812 / 375 ) && ( pixRatio === 3 ) ) {
                                                    detectedDeviceName = "iPhone XS";
                                                } else {
                                                    detectedDeviceName = "iPhone XR";
                                                }
                                            }
                                            break;
                                        }

                                        case "Apple A12X GPU":
                                            if ( isIPad ) {
                                                detectedDeviceName = "iPad Pro 12.9";
                                            }
                                            break;

                                        case "Apple A13 GPU":
                                            if ( !isIPad ) {
                                                detectedDeviceName = "iPhone 11";
                                            }
                                            break;
                                        case "Apple A14 GPU":
                                            if ( !isIPad ) {
                                                detectedDeviceName = "iPhone 12";
                                            }
                                            break;
                                    }
                                }
                            }
                        }
                    } catch {
                        detectedDeviceName = undefined;
                    }

                    if ( !detectedDeviceName ) {
                        if ( isIPad ) {
                            if ( DeviceCapabilities.checkMatchingRatio( ratio, 1024 / 768 ) ) {
                                detectedDeviceName = "iPad";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 1112 / 834 ) ) {
                                detectedDeviceName = "iPad Pro 10.5";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 1366 / 1024 ) ) {
                                detectedDeviceName = "iPad Pro 12.9";
                            }
                        } else {
                            if ( DeviceCapabilities.checkMatchingRatio( ratio, 896 / 414 ) && ( pixRatio === 3 ) ) {
                                detectedDeviceName = "iPhone XR";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 812 / 375 ) && ( pixRatio === 3 ) ) {
                                detectedDeviceName = "iPhone X";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 736 / 414 ) && ( pixRatio === 3 ) ) {
                                detectedDeviceName = "iPhone 6 Plus";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 667 / 375 ) && ( pixRatio === 2 ) ) {
                                detectedDeviceName = "iPhone 6";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 71 / 40 ) && ( pixRatio === 2 ) ) {
                                detectedDeviceName = "iPhone 5";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 1.5 ) && ( pixRatio === 2 ) ) {
                                detectedDeviceName = "iPhone 4";
                            } else if ( DeviceCapabilities.checkMatchingRatio( ratio, 1.5 ) && ( pixRatio === 1 ) ) {
                                detectedDeviceName = "iPhone 3G";
                            }
                        }
                    }

                    if ( detectedDeviceName ) {
                        DeviceCapabilities._detectedDeviceName = detectedDeviceName;
                    }
                }
            } catch ( e ) {
                zenDiagnostics.warn( "Unable to determine device capabilities" );
            }

            // If we've already detected this is low spec, don't bother further checking.
            if ( DeviceCapabilities.isLowSpec ) {
                return;
            }

            // Set this to false in case it was undefined before.
            DeviceCapabilities._isLowSpec = false;

            // If we're not on mobile, assume high spec.
            if ( DeviceCapabilities._basicDeviceType !== BasicDeviceType.MOBILE ) {
                return;
            }

            // Ensure we have the config for device detection.
            let assetData = AssetManager.getAssetData( DeviceCapabilities.PROPERTY_FILE );
            if ( assetData === undefined ) {
                return;
            }

            // Loop through all listed devices in the config and see if this is any one of them.
            let deviceList: string[];
            let specData = assetData.deviceMatch;
            if ( specData ) {
                let found: boolean = false;
                let userAgentLowerCase = navigator.userAgent.toLowerCase();

                for ( let key of Object.keys( specData ) ) {
                    deviceList = specData[key];
                    for ( let device of deviceList ) {
                        let deviceLowerCase = device.toLowerCase();

                        if ( ( DeviceCapabilities._detectedDeviceName !== undefined ) &&
                            ( DeviceCapabilities._detectedDeviceName.toLowerCase() === deviceLowerCase ) ) {
                            found = true;
                        } else if ( ( deviceLowerCase.charAt( 0 ) === "!" ) && ( userAgentLowerCase.indexOf( deviceLowerCase.substr( 1 ) ) >= 0 ) ) {
                            found = true;
                        } else if ( ( userAgentLowerCase.indexOf( deviceLowerCase + " " ) === 0 ) ||
                            ( userAgentLowerCase.indexOf( deviceLowerCase ) >= 0 ) ) {
                            found = true;
                        }

                        if ( found ) {
                            DeviceCapabilities._detectedDeviceName = key;
                            break;
                        }
                    }

                    if ( found ) {
                        break;
                    }
                }
            }

            // Check if the detected device is listed as a low spec device.
            deviceList = assetData.lowSpecDevices;
            for ( let deviceName of deviceList ) {
                if ( DeviceCapabilities._detectedDeviceName === deviceName ) {
                    DeviceCapabilities._isLowSpec = true;
                    break;
                }
            }

        }

        private static checkMatchingRatio( value1: number, value2: number, precision: number = 5 ): boolean {
            return ( Number( value1 ).toFixed( precision ) === Number( value2 ).toFixed( precision ) );
        }
    }

    DeviceCapabilities.initialize();
}
