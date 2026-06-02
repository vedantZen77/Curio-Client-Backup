module Zen {

    /**
     * Data manager keys for device information
     */
    export enum DeviceInformationData {

        /**
         * The general type of physical device being used.
         *
         * @returns {Zen.DeviceType} The string name for the type of device.
         */
        DEVICE_TYPE = "Zen.DeviceInformationData.DEVICE_TYPE",

        /**
         * The general type of physical device and client being used.
         *
         * @returns {Zen.DeviceTypeExtended} The string name for the type of device and client.
         */
        DEVICE_TYPE_EXTENDED = "Zen.DeviceInformationData.DEVICE_TYPE_EXTENDED",

        /**
         * The basic type of physical device being used, between desktop and mobile.
         *
         * @returns {Zen.BasicDeviceType} The string name for the type of device.
         */
        DEVICE_TYPE_BASIC = "Zen.DeviceInformationData.DEVICE_TYPE_BASIC",

        /**
         * The browser being used.
         * 
         * @returns {Zen.Browser} The name of the browser in use.
         */
        BROWSER = "Zen.DeviceInformationData.BROWSER",

        /**
         * The operating system being used.
         * 
         * @returns {Zen.OperatingSystem} The name of the OS in use.
         */
        OS = "Zen.DeviceInformationData.OS",

        /**
         * Indicates whether this device or browser requires low spec mode to be used.
         * 
         * @returns {boolean} TRUE if this should use low spec settings.
         */
        IS_LOW_SPEC = "Zen.DeviceInformationData.IS_LOW_SPEC",

        /**
         * The current physical orientation of the device.
         * 
         * @returns {Zen.Orientation} The string name of the orientation.
         */
        ORIENTATION = "Zen.DeviceInformationData.ORIENTATION",

        /**
         * Whether the current browser is specifically UC browser, which needs special accommodation.
         * 
         * @returns {boolean} TRUE if this is UC browser.
         */
        IS_UC = "Zen.DeviceInformationData.IS_UC"
    }

    /**
     * Determines whether the client is being run as desktop or mobile.
     */
    export enum DeviceTypeExtended {
        /** Undefined. */
        UNDEFINED = "UNDEFINED",

        /** Unknown. */
        UNKNOWN = "UNKNOWN",

        /** Desktop Browser. */
        DESKTOP_BROWSER = "DESKTOP_BROWSER",

        /** Desktop Client. */
        DESKTOP_CLIENT = "DESKTOP_CLIENT",

        /** Desktop Native. */
        DESKTOP_NATIVE = "DESKTOP_NATIVE",

        /** Mobile Browser. */
        MOBILE_BROWSER = "MOBILE_BROWSER",

        /** Mobile Client. */
        MOBILE_CLIENT = "MOBILE_CLIENT",

        /** Mobile Native. */
        MOBILE_NATIVE = "MOBILE_NATIVE"
    }

    /**
     * Determines which browser the client is running in.
     */
    export enum Browser {

        /** Undefined. */
        UNDEFINED = "undefined",

        /** UC Browser. */
        UC = "UC Browser",

        /** Oppo Browser. */
        OPPO = "Oppo Browser",

        /** QQ Browser. */
        QQ = "QQ Browser",

        /** Samsung Native. */
        SAMSUNG_NATIVE = "Samsung Native",

        /** Opera. */
        OPERA = "Opera",

        /** MS Edge. */
        EDGE = "MS Edge",

        /** MS Internet Explorer. */
        INTERNET_EXPLODER = "MS IE",

        /** Safari. */
        SAFARI = "Safari",

        /** Safari (Mobile). */
        SAFARI_MOBILE = "Safari (Mobile)",

        /** Firefox. */
        FIREFOX = "Firefox",

        /** Chrome. */
        CHROME = "Chrome"
    }

    /**
     * The type of the device being used: desktop, phone, or tablet.
     */
    export enum DeviceType {

        /** Unknown. */
        UNKNOWN,

        /** Desktop. */
        DESKTOP,

        /** Phone. */
        PHONE,

        /** Tablet. */
        TABLET
    }

    /**
     * The basic device types: desktop or phone
     */
    export enum BasicDeviceType {

        /** Unknown. */
        UNKNOWN = "unknown",

        /** Desktop. */
        DESKTOP = "desktop",

        /** Mobile. */
        MOBILE = "mobile"
    }

    /**
     * Represents the current device's operating system.
     */
    export enum OperatingSystem {

        /** iOS. */
        IOS = "iOS",

        /** Macintosh. */
        MACINTOSH = "Macintosh",

        /** Windows. */
        WINDOWS = "Windows",

        /** Win32. */
        WIN_32 = "Win32",

        /** Android. */
        ANDROID = "Android",

        /** AndroidOS. */
        ANDROID_OS = "AndroidOS",

        /** Unknown. */
        UNKNOWN = "Unknown"
    }

    /**
     * Keys used to retrieve client information from the Zen data manager.
     */
    export enum DeviceClientInfo {

        /**
         * Display mode of the game. Used in cases where a specific client ID might lock the game to a certain
         * device format. Should return "desktop", "mobile" or undefined.
         * @type {DeviceClientType}
         */
        CLIENT_MODE = "System.ClientMode",
    }

    /**
     * Keys used to define the client mode, returned by DeviceClientInfo.CLIENT_MODE request
     */
    export enum DeviceClientType {

        /**
         * Client is desktop
         */
        DESKTOP = "desktop",

        /**
         * Client is mobile
         */
        MOBILE = "mobile",
    }
}