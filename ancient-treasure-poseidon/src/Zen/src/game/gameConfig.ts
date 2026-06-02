/// <reference path="../../interfaces/dataTypes/IGlyphMapEntry.ts" />
/// <reference path="../managers/levelManager/stateLevelInfoConfig.ts" />

module Zen {

    /**
     * Base game application context
     */
    export class GameConfig implements IGameConfig {

        /**
         * The name of this game.
         */
        public name: string;

        /**
         * Shortened name of game. Used by local storage.
         */
        public shortName: string;

        /**
         * List of core assets necessary for the engine to load
         */
        public coreAssets: string[] = [];

        /**
         * The available modes, such as "mobile" or "desktop".
         */
        public modes: string[] = [];

        /**
         * Default width of this game. Default: 1280
         */
        public defaultWidth: number = 1280;

        /**
         * Default height of this game. Default: 720
         */
        public defaultHeight: number = 720;

        /**
         * Framerate of this game. Default: 60
         */
        public frameRate: number = 60;

        /**
         * Setting this to false will treat all devices as having a pixel resolution of 1 
         * rather than the web page reported resolution which is greater than one for modern 
         * devices. Default: true.
         */
        public useDevicePixelResolution: boolean = true;

        /**
         * Should the max pixel resolution be limited? Default: true.
         */
        public limitMaximumPixelResolution: boolean = true;

        /**
         * Maximium pixel resolution. Default: 2.0
         */
        public maximumPixelResolution: number = 2.0;

        /**
         * Array of supported resolutions
         */
        public supportedResolutions: Resolution[] = [];

        /**
         * Configuration settings
         */
        public configSettings: Dictionary<any> = {};

        /**
         * Object pool definition(s)
         */
        public objectPools: Resources.ObjectPoolConfig[] = [];

        /**
         * The state level information to be used when loading levels for each state.
         */
        public stateLevelInfo: Dictionary<StateLevelInfoConfig[]> = {};

        /**
         * The master game object that controls things between levels. 
         * Non display components and behaviors may be attached to this object
         * such as gameStates etc.
         */
        public masterObject: any;

        /**
         * Represents a json collection (Array) of component definitions.
         */
        public components: any;

        /**
         * Represents a json collection (Array) of behavior definitions.
         */
        public behaviors: any;

        /**
         * The glyph map used by all bitmapped fonts
         */
        public glyphMap: IGlyphMapEntry[] = [];

        /**
         * The number of frames to wait before processing the next batch of messages in the messagePublisher. Default: 3
         */
        public messageFrameMeter: number = 3;

        /**
         * The max number of queued messages that will be processed in a single frame. Default: 50
         */
        public messageMaxPostsPerFrame: number = 50;

        /**
         * TRUE if the canvas is scaled externally (for example, by V's Scaler API)
         */
        public useExternalScaler: boolean = true;

        /**
         * Populates this configuration from JSON.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( jsonConfiguration !== undefined ) {

                // Name
                if ( jsonConfiguration.name === undefined ) {
                    throw new Error( "Game configuration requires the name property to be populated." );
                }
                this.name = String( jsonConfiguration.name );

                // Short name
                if ( jsonConfiguration.shortName === undefined ) {
                    jsonConfiguration.shortName = this.name;
                }
                this.shortName = String( jsonConfiguration.shortName );

                // Modes
                if ( jsonConfiguration.modes === undefined ) {
                    throw new Error( "Game configuration requires the modes property to be populated." );
                }
                this.modes = jsonConfiguration.modes as string[];

                // Create the finite state machine which defines the main game state.
                if ( Utilities.exists( jsonConfiguration.coreAssets ) ) {
                    this.coreAssets = jsonConfiguration.coreAssets;
                } else {
                    throw new Error( "GameConfig : 'coreAssets' is REQUIRED" );
                }

                // MasterGameObject definition keyed to masterObject
                if ( Utilities.exists( jsonConfiguration.masterObject ) ) {
                    this.masterObject = jsonConfiguration.masterObject;
                }

                // Components definition for Engine components dictionary (usuable by the MasterGameObject)
                if ( Utilities.exists( jsonConfiguration.components ) ) {
                    this.components = jsonConfiguration.components;
                }

                // Behaviors definition for Engine behaviors dictionary (usuable by the MasterGameObject)
                if ( Utilities.exists( jsonConfiguration.behaviors ) ) {
                    this.behaviors = jsonConfiguration.behaviors;
                }

                if ( jsonConfiguration.defaultWidth !== undefined ) {
                    this.defaultWidth = Number( jsonConfiguration.defaultWidth );
                }

                if ( jsonConfiguration.defaultHeight !== undefined ) {
                    this.defaultHeight = Number( jsonConfiguration.defaultHeight );
                }

                if ( jsonConfiguration.frameRate !== undefined ) {
                    this.frameRate = Number( jsonConfiguration.frameRate );
                }

                if ( jsonConfiguration.useDevicePixelResolution !== undefined ) {
                    this.useDevicePixelResolution = Boolean( jsonConfiguration.useDevicePixelResolution );
                }

                if ( jsonConfiguration.useDevicePixelResolution !== undefined ) {
                    this.useDevicePixelResolution = Boolean( jsonConfiguration.useDevicePixelResolution );
                }

                if ( jsonConfiguration.limitMaximumPixelResolution !== undefined ) {
                    this.limitMaximumPixelResolution = Boolean( jsonConfiguration.limitMaximumPixelResolution );
                }

                if ( jsonConfiguration.maximumPixelResolution !== undefined ) {
                    this.maximumPixelResolution = Number( jsonConfiguration.maximumPixelResolution );
                }

                if ( jsonConfiguration.messageFrameMeter !== undefined ) {
                    this.messageFrameMeter = Number( jsonConfiguration.messageFrameMeter );

                    MessagePublisher.setFrameMeter( this.messageFrameMeter );
                }

                if ( jsonConfiguration.messageMaxPostsPerFrame !== undefined ) {
                    this.messageMaxPostsPerFrame = Number( jsonConfiguration.messageMaxPostsPerFrame );

                    MessagePublisher.setMaxPostsPerFrame( this.messageMaxPostsPerFrame );
                }

                // Glyph map
                if ( Utilities.exists( jsonConfiguration.glyphMap ) ) {
                    this.glyphMap = jsonConfiguration.glyphMap;
                    for ( let map of this.glyphMap ) {
                        // This is necessary for character sequences that could not be properly represented in a 
                        // JSON configuration file, such as the "Kroner space", which is ASCII character #160 but 
                        // actually looks like a space... So yeah... - DF
                        if ( map.codeValues !== undefined ) {
                            map.code = "";
                            for ( let code of map.codeValues ) {
                                map.code += String.fromCharCode( code );
                            }
                        }
                    }
                }

                // Supported resolutions.
                if ( jsonConfiguration.supportedResolutions !== undefined ) {
                    for ( let r of Object.keys( jsonConfiguration.supportedResolutions ) ) {

                        let resConfig = jsonConfiguration.supportedResolutions[r];

                        let width: number;
                        let height: number;
                        let path: string = "";
                        let type: ResolutionType = ResolutionType.ANY;

                        if ( resConfig.width === undefined ) {
                            throw new Error( "Resolution width must be defined in configuration." );
                        }
                        width = Number( resConfig.width );

                        if ( resConfig.height === undefined ) {
                            throw new Error( "Resolution height must be defined in configuration." );
                        }
                        height = Number( resConfig.height );

                        if ( resConfig.path !== undefined ) {
                            path = resConfig.path;
                        }

                        if ( resConfig.type !== undefined ) {
                            type = resConfig.type as ResolutionType;
                        }

                        this.supportedResolutions.push( new Resolution( width, height, path, type ) );
                    }
                }

                // Custom configuration settings.
                if ( jsonConfiguration.configSettings !== undefined ) {
                    for ( let s of Object.keys( jsonConfiguration.configSettings ) ) {
                        let settingObj = jsonConfiguration.configSettings[s];

                        if ( settingObj.name === undefined ) {
                            throw new Error( "Config setting must declare a name field." );
                        }

                        if ( settingObj.value === undefined ) {
                            throw new Error( "Config setting must declare a value field." );
                        }
                        this.configSettings[settingObj.name] = settingObj.value;
                    }
                }

                // Object pools.
                if ( jsonConfiguration.objectPools !== undefined && jsonConfiguration.objectPools.length ) {
                    for ( let poolConfig of jsonConfiguration.objectPools ) {
                        let objPoolCfg = new Resources.ObjectPoolConfig();
                        objPoolCfg.populateFromJson( poolConfig );
                        this.objectPools.push( objPoolCfg );
                    }

                    // Default message pool to be used by Message through ObjectPoolManager
                    let defaultPoolStr = String( this.configSettings[Resources.ObjectPoolDefaults.MESSAGE] );
                    if ( defaultPoolStr ) {
                        ObjectPoolManager.defaultMessagePoolStr = defaultPoolStr;
                    }
                }

                if ( jsonConfiguration.stateLevelInfo !== undefined ) {
                    this.stateLevelInfo = {};
                    for ( let key of Object.keys( jsonConfiguration.stateLevelInfo ) ) {
                        this.stateLevelInfo[key] = [];
                        for ( let info of jsonConfiguration.stateLevelInfo[key] ) {
                            let startLevelConfig = new StateLevelInfoConfig();
                            startLevelConfig.populateFromJson( info );
                            this.stateLevelInfo[key].push( startLevelConfig );
                        }
                    }
                }

                if ( Utilities.exists( jsonConfiguration.useExternalScaler ) ) {
                    this.useExternalScaler = Boolean( jsonConfiguration.useExternalScaler );
                }
            }
        }

        /**
         * Get a configuration value. Provides support for inlining a default value.
         * @param key The configSettings key to retrieve
         * @param defaultValue (Optional) The default value if the key does not exist in configSettings
         */
        public getConfigSetting<T>( key: string, defaultValue?: T ): T {
            let value = ( this.configSettings[key] as T );
            if ( value === undefined ) {
                value = defaultValue;
            }
            return value;
        }
    }
}