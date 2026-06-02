module Zen.Slots {

    /**
     * Enumeration of data keys related to system settings
     * 
     * Proper use of the following: To retrieve any one of these values, make the following method call... For example:
     *      Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPIN_AMOUNTS );
     */
    export enum SystemSettingData {

        /**
         * TRUE if game sounds are enabled (not muted)
         * @type {boolean}
         */
        SOUND_ENABLE_ALL = "System.SoundsAll",

        /**
         * TRUE if background sounds are enabled (not muted)
         * @type {boolean}
         */
        SOUND_ENABLE_BACKGROUND = "System.SoundsBackground",

        /**
         * TRUE if game sounds are enabled (not muted)
         * @type {boolean}
         */
        SOUND_ENABLE_GAME = "System.SoundsGame",

        /**
         * TRUE if the tutorial is enabled
         * @type {boolean}
         */
        TUTORIAL = "System.Tutorial",

        /**
         * TRUE if quick spin is active
         * @type {boolean}
         */
        QUICK_SPIN = "System.QuickSpin",

        /**
         * TRUE if turbo spin is active
         * @type {boolean}
         */
        TURBO_SPIN = "System.TurboSpin",

        /**
         * TRUE if using the space bar to spin is active
         * @type {boolean}
         */
        SPACE_TO_SPIN = "System.SpaceToSpin",

        /**
         * TRUE if using the enter key to spin is active
         * @type {boolean}
         */
        ENTER_TO_SPIN = "System.EnterToSpin",

        /**
         * TRUE if in "boost" mode, whatever that is
         * @type {boolean}
         */
        BOOST_MODE = "System.BoostMode",

        /**
         * Spin button position in portrait mode
         * @type {number}
         */
        SPIN_POSITION_PORTRAIT = "System.SpinPositionPortrait",

        /**
         * Spin button position in landscape mode
         * @type {number}
         */
        SPIN_POSITION_LANDSCAPE = "System.SpinPositionLandscape",
    }

    /**
     * Register most of the above in the local storage manager
     */

    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SOUND_ENABLE_ALL, "SoundsAll", LocalStorageType.BOOLEAN, true );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SOUND_ENABLE_BACKGROUND, "SoundsBkgnd", LocalStorageType.BOOLEAN, true );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SOUND_ENABLE_GAME, "SoundsGame", LocalStorageType.BOOLEAN, true );

    LocalStorageManager.registerPropertyDefinition( SystemSettingData.TUTORIAL, "Tutorial", LocalStorageType.BOOLEAN, true );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.QUICK_SPIN, "QuickSpin", LocalStorageType.BOOLEAN, false );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.TURBO_SPIN, "TurboSpin", LocalStorageType.BOOLEAN, false );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SPACE_TO_SPIN, "SpaceSpin", LocalStorageType.BOOLEAN, false );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.ENTER_TO_SPIN, "EnterSpin", LocalStorageType.BOOLEAN, false );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.BOOST_MODE, "BoostMode", LocalStorageType.BOOLEAN, false );

    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SPIN_POSITION_PORTRAIT, "SpinBtnP", LocalStorageType.NUMBER, 1 );
    LocalStorageManager.registerPropertyDefinition( SystemSettingData.SPIN_POSITION_LANDSCAPE, "SpinBtnL", LocalStorageType.NUMBER, 7 );
}