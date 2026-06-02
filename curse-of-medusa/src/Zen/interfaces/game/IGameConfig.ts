/// <reference path="../dataTypes/IGlyphMapEntry.ts" />
/// <reference path="../../src/resources/pool/objectPoolConfig.ts" />

module Zen {

    /**
     * Represents a game configuration.
     */
    export interface IGameConfig {

        /**
         * The name of this game.
         */
        name: string;

        /**
         * Shortened name of game. Used by local storage.
         */
        shortName: string;

        /**
         * The available modes, such as "mobile" or "desktop".
         */
        modes: string[];

        /**
         * Default width of game
         */
        defaultWidth: number;

        /**
         * Default height of game
         */
        defaultHeight: number;

        /**
         * Framerate of game
         */
        frameRate: number;

        /**
         * setting this to false will treat all devices as having a pixel resolution 
         * of 1 rather than the web page reported resolution which is greater than one
         * for modern devices
         */
        useDevicePixelResolution: boolean;

        /**
         * Should the max pixel resolution be limited?
         */
        limitMaximumPixelResolution: boolean;

        /**
         * Maximium pixel resolution
         */
        maximumPixelResolution: number;

        /**
         * Array of supported resolutions
         */
        supportedResolutions: Resolution[];

        /**
         * Configuration settings
         */
        configSettings: Dictionary<any>;

        /**
         * Object pool definition(s)
         */
        objectPools: Resources.ObjectPoolConfig[];

        /**
         * The state level information to be used when loading levels for each state.
         */
        stateLevelInfo: Dictionary<StateLevelInfoConfig[]>;

        /**
         * The master game object that controls things between levels. 
         * Non display components and behaviors may be attached to this object
         * such as gameStates etc.
         */
        masterObject: any;

        /**
         * The glyph map used by all bitmapped fonts
         */
        glyphMap: IGlyphMapEntry[];

        /**
         * The number of frames to wait before processing the next batch of messages in the messagePublisher.
         */
        messageFrameMeter: number;

        /**
         * The max number of queued messages that will be processed in a single frame.
         */
        messageMaxPostsPerFrame: number;

        /**
         * TRUE if the canvas is scaled externally (for example, by V's Scaler API)
         */
        useExternalScaler: boolean;

        /**
         * Represents a json collection (Array) of component definitions.
         */
        components: any;

        /**
         * Represents a json collection (Array) of behavior definitions.
         */
        behaviors: any;

        /**
         * Populates this configuration from JSON.
         */
        populateFromJson( jsonConfiguration: any ): void;

        /**
         * Get a configuration value. Provides support for inlining a default value.
         * @param key The configSettings key to retrieve
         * @param defaultValue (Optional) The default value if the key does not exist in configSettings
         */
        getConfigSetting<T>( key: string, defaultValue?: T ): T;
    }
}
