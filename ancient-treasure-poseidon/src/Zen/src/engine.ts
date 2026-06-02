/// <reference path="game/coreAssets.ts" />

/**
 * As defined in the preloader library (for example, VPreloader or TitanPreloader)
 */
// tslint:disable
declare namespace ZenPreloader {
    const Preloader: any;
}
// tslint:enable

module Zen {

    /**
     * Engine singleton controller class.
     */
    export class Engine {

        /**
         * Internal game loop state which indicates whether the game is preloading, loading, updating, etc.
         */
        public static state: EngineState = EngineState.STARTUP;

        /**
         * Screen resolution mapper.  This class is used to match asset folders to the user's client device resolution.
         */
        public static resolutionMapper: ResolutionMapper;

        /**
         * Name of the GAME CONFIG asset set
         */
        public static readonly CONFIG_ASSET_SET: string = "Zen:GameConfig";

        /**
         * Name of the CORE ASSETS asset set
         */
        public static readonly CORE_ASSET_SET: string = "Zen:CoreAssets";

        private static readonly GAME_CONFIG_FULL_PATH: string = "config/core/" + CoreAsset.GAME_CONFIG;

        private static _game: IGame;
        private static _previousTime: number = 0.0;
        private static _frameTime: number = 0;
        private static _frameNumber: number = 0;
        private static _memory: any;
        private static _updateAccuracySecs: number;
        private static _updateAccuracyMilSecs: number;
        private static _fpsTimeAccum: number = 0;
        private static _numGameFrames: number = 0;
        private static _actualGameFps = 0;
        private static _fps: number = 30.0;

        private static _preloadFrameTime: number = 0.0;
        private static _preloadTimeAccumulated: number = 0;

        private static _currentDeviceOrientation: Orientation;

        private static _components: ComponentDictionary = {};
        private static _behaviors: BehaviorDictionary = {};
        private static _pendingObjects: IPendingObjectInfo[] = [];

        private static _masterGameObject: MasterGameObject;

        private static _startupActions: Zen.IActionQueue;

        private static _timeScale: number = 1.0;

        private static _stepModeEnabled: boolean = false;
        private static _updateStepFlagged: boolean = false;

        /**
         * Constructor made private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Returns the game instance used by this engine.
         */
        public static get game(): IGame {
            return Engine._game;
        }

        /**
         * Returns memory properties for this engine.
         */
        public static get memory(): any {
            return Engine._memory;
        }

        /**
         * The collection of components available to the master game object.
         */
        public static get components(): ComponentDictionary {
            return Engine._components;
        }

        /**
         * The collection of behaviors available to the master game object.
         */
        public static get behaviors(): BehaviorDictionary {
            return Engine._behaviors;
        }

        /**
         * Returns the master game object.
         */
        public static get masterGameObject(): MasterGameObject {
            return Engine._masterGameObject;
        }

        /**
         * FPS profiling --gets the current render update frequency.
         */
        public static get actualRenderFps(): number {
            return RenderManager.getRenderer().getCurrentAverageFPS();
        }

        /**
         * Gets the time scale of the engine. Can be used to speed up or slow down timing
         * for debugging purposes.
         */
        public static get timeScale(): number {
            return Engine._timeScale;
        }

        /**
         * Sets the time scale of the engine. Can be used to speed up or slow down timing
         * for debugging purposes. Value must be positive.
         */
        public static set timeScale( value: number ) {
            if ( value < 0 ) {
                zenDiagnostics.warn( "Cannot set Engine.timeScale to a negative value. Setting to default of 1.0" );
                Engine._timeScale = 1.0;
            } else {
                Engine._timeScale = value;
            }
        }

        /**
         * Indicates if step mode is enabled. If so, the engine's frame time will only advance by one frame when
         * Engine.stepFrame() is called.
         */
        public static get stepModeEnabled(): boolean {
            return Engine._stepModeEnabled;
        }

        /**
         * Sets if step mode is enabled. If so, the engine's frame time will only advance by one frame when
         * Engine.stepFrame() is called.
         */
        public static set stepModeEnabled( value: boolean ) {
            Engine._stepModeEnabled = value;
            if ( value === false ) {
                Engine._updateStepFlagged = false;
            }
        }

        /**
         * Gets the frame number for debugging purposes.
         */
        public static get frameNumber(): number {
            return Engine._frameNumber;
        }

        /**
         * Sets the engine's game instance and kicks off the game loop.
         * @param game The game class instance.
         */
        public static start( game?: IGame ): void {

            if ( game === undefined ) {
                game = new BaseGame();
            }

            // Stand up managers.
            BrowserManager.initialize();
            RenderManager.startup();

            AudioSystem.initialize();
            AssetManager.initialize();
            TweenManager.initialize();

            QueryStringHelper.parse();
            Engine._game = game;
            Engine._game.initialize();

            // set default window size
            BrowserManager.onWindowResize();

            // Subscribe to some messages to handle when core assets are loaded.
            MessagePublisher.subscribe( AssetManager.Messages.AssetSetLoaded + ":" + Engine.CONFIG_ASSET_SET, Engine.onGameConfigLoaded );
            MessagePublisher.subscribe( AssetManager.Messages.AssetSetLoaded + ":" + Engine.CORE_ASSET_SET, Engine.onCoreAssetSetLoaded );

            // STARTUP ACTION QUEUE
            Engine._startupActions = new Zen.ActionQueue();

            if ( ClientManager.client === undefined ) {
                Engine._startupActions.add( new Zen.MessageListenAction( Zen.ClientServiceMessage.CLIENT_REGISTERED ) );
            }

            Engine._startupActions.add( new Zen.CallbackAction( Engine.loadGameConfig ) );

            // Listen for them to load.
            Engine._startupActions.add( new Zen.MessageListenAction( Zen.ClientServiceMessage.CORE_ASSETS_LOADED ) );
            Engine._startupActions.add( new Zen.MessagePostAction( Zen.ServerMessage.SERVICE_ACTIVATE ) );

            Engine._startupActions.add( new InitializeTaskManagerAction() );

            Engine._startupActions.execute();
            // END ACTION QUEUE

            // Kick off the main loop
            Engine.loop();
        }

        /**
         * Stops this engine.
         */

        public static stop(): void {
            Engine.game.shutdown();
            Engine.game.unload();
            Engine.game.destroy();
        }

        /**
         * Flags the engine to proceed one frame forward when step mode is enabled.
         * Ignored otherwise.
         */
        public static stepFrame(): void {
            if ( Engine._stepModeEnabled ) {
                this._updateStepFlagged = true;
            }
        }

        /**
         * Destroys this engine.
         */
        public static destroy(): void {
            if ( Engine.game.gameRunState === GameRunState.RUNNING ) {
                Engine.stop();
            }

            DataManager.destroy();

            // Clear out Master Object references to components
            for ( let component in Engine._components ) {
                if ( Engine._components.hasOwnProperty( component ) ) {
                    delete Engine._components[component];
                }
            }
            Engine._components = undefined;

            // Clear out Master Object references to behaviors
            for ( let behavior in Engine._behaviors ) {
                if ( Engine._behaviors.hasOwnProperty( behavior ) ) {
                    delete Engine._behaviors[behavior];
                }
            }

            Engine._behaviors = undefined;

            LevelManager.destroy();
            RenderManager.destroy();
            AssetManager.destroy();
        }

        /**
         * Registers a new component dictionary, merging it in with the existing dictionary of component definitions.
         * @param newComponents The new component definitions to register in the global component dictionary.
         */
        public static registerComponentDefinitions( newComponents: ComponentDictionary ): void {
            Engine._components = {
                ...Engine._components,
                ...newComponents,
            };
        }

        /**
         * Registers a new behavior dictionary, merging it in with the existing dictionary of behavior definitions.
         * @param newBehaviors The new behavior definitions to register in the global behavior dictionary.
         */
        public static registerBehaviorDefinitions( newBehaviors: BehaviorDictionary ): void {
            Engine._behaviors = {
                ...Engine._behaviors,
                ...newBehaviors,
            };
        }

        /**
         * Get a configuration value. Provides support for inlining a default value.
         * @param key The configSettings key to retrieve
         * @param defaultValue (Optional) The default value if the key does not exist in configSettings
         */
        public static getConfigSetting<T>( key: string, defaultValue?: T ): T {
            return Engine.game.gameConfig.getConfigSetting<T>( key, defaultValue );
        }

        /**
         * Indicates whether this game is in the asset preloading stage.
         * @returns True if at least one required asset or asset set in this game is still loading (i.e. Assets are still preloading); otherwise false.
         */
        private static preLoading(): boolean {
            let dt = Engine.getDeltaTime();

            // dt is in milliseconds, we need to convert to secs, then get secs fraction for one frame.
            Engine._preloadFrameTime = dt / 1000.0;

            let firstTime: boolean = ( Engine._preloadTimeAccumulated === 0 );

            Engine._preloadTimeAccumulated += Engine._preloadFrameTime;

            let clientReady = ( ClientManager.client === undefined ) ? false : ClientManager.client.isReady;

            let preLoading = !ServerManager.isServiceReady || !clientReady || Engine._game.preLoading();
            if ( !preLoading ) {
                zenDiagnostics.log( "%cBaseGame(" + Engine._game.name + ")::preLoading(DONE)", "color:#00ff00" );
                Engine._previousTime = 0.0;
            } else {
                if ( firstTime || Engine._preloadTimeAccumulated > 1.0 ) {
                    Engine._preloadTimeAccumulated -= 1.0;
                }
            }

            return preLoading;
        }

        /**
         * Executed when the engine's preload is complete, but before load is called.
         */
        private static preloadComplete(): void {

        }

        /**
         * Executed when the engine's load is complete but before pre-update is entered.
         */
        private static loadComplete(): void {

            // Stand up some core managers
            LevelManager.initialize();
            LocalizationManager.initialize();

            if ( Engine.game.gameConfig.frameRate !== undefined ) {
                Engine._fps = Engine.game.gameConfig.frameRate;
            }

            zenDiagnostics.info( "Game fixed update configured at " + Engine._fps + " FPS" );

            Engine._updateAccuracySecs = 1.0 / Engine._fps;
            Engine._updateAccuracyMilSecs = Engine._updateAccuracySecs * 1000.0;

            // Initialize resolution mapper
            let resX = screen.width;
            let resY = screen.height;
            if ( window.devicePixelRatio ) {
                resX *= window.devicePixelRatio;
                resY *= window.devicePixelRatio;
            }

            // Force the correct ordering so we get the right aspect ratio
            if ( resY > resX ) {
                let tempX = resX;
                resX = resY;
                resY = tempX;
            }

            let curRes: Resolution = new Resolution( resX, resY, "", ResolutionType.ANY );
            zenDiagnostics.info( "gameConfig.supportedResolutions", Engine.game.gameConfig.supportedResolutions );
            Engine.resolutionMapper = new ResolutionMapper( Engine.game.gameConfig.supportedResolutions, curRes );
            Engine.game.gameConfig.defaultWidth = Engine.resolutionMapper.resolution.x;
            Engine.game.gameConfig.defaultHeight = Engine.resolutionMapper.resolution.y;
            zenDiagnostics.info( "Resolution Mapper detected asset resolution: w: " + Engine.resolutionMapper.resolution.x +
                " h: " + Engine.resolutionMapper.resolution.y + " Asset path: " + Engine.resolutionMapper.resolution.assetPath );

            // Prep the asset manager to begin asset loading now that the statup levels are registered.
            let assetConfig = AssetManager.getAssetData( CoreAsset.ASSET_SET_CONFIG );
            if ( assetConfig !== undefined ) {
                let pathMap: Dictionary<string> = {};

                pathMap.RESOLUTION_PATH = Engine.resolutionMapper.resolution.assetPath;
                pathMap.LANGUAGE = Zen.LocalizationManager.languageCode;
                pathMap.CODEC = Zen.AudioSystem.preferredAudioCodec?.replace( ".", "" );
                pathMap.CLIENT_MODE = Zen.DataManager.getValue<string>( Zen.DeviceClientInfo.CLIENT_MODE );

                if (
                    ( typeof ( ZenPreloader ) !== "undefined" ) &&
                    ( ZenPreloader.Preloader !== undefined )
                ) {
                    pathMap.MODULE_ID = ZenPreloader.Preloader.moduleId;
                    pathMap.CLIENT_ID = ZenPreloader.Preloader.clientId;
                }

                // Added for compatibility with format in assetCollections.json
                pathMap.resolution = pathMap.RESOLUTION_PATH;
                pathMap.lang = pathMap.LANGUAGE;
                pathMap.codec = pathMap.CODEC;
                pathMap.client = pathMap.CLIENT_MODE;

                AssetManager.configure( assetConfig, pathMap );
            }
        }

        /**
         * Gets the amount of time that has elapsed in milliseconds.
         */
        private static getDeltaTime(): number {

            // Figure out how much real time has ellapsed in milliseconds.
            let now = new Date().getTime();
            let dt = now - ( Engine._previousTime || now );
            Engine._previousTime = now;

            // While debugging or framerate drops too low.
            if ( dt > 1000 || dt <= 0 ) {
                dt = Engine._updateAccuracyMilSecs;
            }

            return dt;
        }

        // Processes the game config to populate the behaviors, components and create/initialize the _masterGameObject
        private static processMasterObject(): void {

            // Process and populate the component definitions in the gameConfig
            Engine._components = {
                ...Engine._components,
                ...ComponentManager.getComponentsFromConfiguration( Engine._game.gameConfig )
            };

            // Process and populate the behavior definitions in the gameConfig
            Engine._behaviors = {
                ...Engine._behaviors,
                ...BehaviorManager.getBehaviorsFromConfiguration( Engine._game.gameConfig )
            };

            // Create master game object, apply needed configuration.
            if ( Engine._masterGameObject === undefined ) {
                let goConfig = new MasterGameObjectConfig( Engine._game.gameConfig );
                Engine._masterGameObject = new MasterGameObject( goConfig );
                Engine._masterGameObject.initialize( Engine._components, Engine._behaviors );
            }
        }

        private static load(): void {
            this._previousTime = undefined;

            Engine._game.load();

            // Stand these up here, since game.load() sets up game configuration.
            BrowserManager.populateFromJson( Engine.game.jsonConfiguration );
            RenderManager.initialize( Engine.game.gameConfig );
            LevelManager.load();

            Engine.processMasterObject();

            if ( Engine._masterGameObject ) {
                Engine._masterGameObject.load();
            }
        }

        private static unload(): void {

            LevelManager.unload();
            Engine._game.unload();
            Engine._masterGameObject.unload();
        }

        private static preupdate(): void {

            TimingPerformance.ZenPerformance.stampPreupdateStart( "engine" );

            // Manually trigger an orientation changed event, so that the game can setup its orientation-aware views.
            BrowserManager.onOrientationChanged();

            // Reset the viewport size here.
            BrowserManager.onWindowResize();

            // do preupdate callbacks
            LevelManager.preupdate();

            Engine._frameTime = 0;

            Engine.game.preupdate();
            Engine._masterGameObject.preupdate();

            TaskManager.start();

            TimingPerformance.ZenPerformance.stampPreupdateEnd( "engine" );
        }

        /**
         * Pauses this engine by halting the game loop until a resume.
         */
        public static pause(): void {
            if ( Engine.game.gameRunState === GameRunState.RUNNING ) {
                Message.post( SystemMessage.WINDOW_PAUSE );
                Engine.game.pause();
            }
        }

        /**
         * Resumes this engine starting the game loop once more.
         */
        public static resume(): void {
            if ( Engine.game.gameRunState === GameRunState.PAUSED ) {
                Engine.game.resume();
                Message.post( SystemMessage.WINDOW_RESUME );
            }
        }

        private static loop(): void {

            // Check for a pause condition BEFORE managers are updated. When paused, the managers should
            // not update.
            if ( Engine.game.gameRunState === GameRunState.PAUSED ) {
                requestAnimationFrame( Engine.loop );
                return;
            }

            // Update/render tick for managers.
            Engine.updateManagers();

            // This "state machine" only needs to be checked if the game is actually running.
            if ( Engine.game.gameRunState === GameRunState.RUNNING ) {
                switch ( Engine.state ) {
                    case EngineState.IDLE:
                        break;
                    case EngineState.STARTUP:
                        Engine.state = EngineState.PRELOAD;
                        break;
                    case EngineState.PRELOAD:
                        if ( !Engine.preLoading() ) {
                            Engine.state = EngineState.PRELOAD_COMPLETE;
                        }
                        break;
                    case EngineState.PRELOAD_COMPLETE:
                        Engine.preloadComplete();
                        Engine.state = EngineState.LOAD;
                        break;
                    case EngineState.LOAD:
                        Engine.load();
                        Engine.state = EngineState.LOAD_COMPLETE;
                        break;
                    case EngineState.LOAD_COMPLETE:
                        Engine.loadComplete();
                        Engine.state = EngineState.PREUPDATE;
                        break;
                    case EngineState.PREUPDATE:
                        Engine.preupdate();
                        Engine.state = EngineState.RUN;
                        break;
                    case EngineState.RUN:
                        Engine.updateFrame();
                        break;
                    default:
                        throw new Error( "Invalid EngineState: " + Engine.state );
                }
                requestAnimationFrame( Engine.loop );
            } else {
                zenDiagnostics.warn( "Engine loop has ended because the game is no longer running." );
            }
        }

        private static updateFrame(): void {
            let dt = Engine.getDeltaTime();

            // dt is in milliseconds, we need to convert to secs, then get secs fraction for one frame.
            Engine._frameTime = dt / 1000.0;

            // Scale the frametime
            Engine._frameTime *= Engine._timeScale;

            // If step mode is enabled, timescale is overridden depending on the update step flag.
            let skipUpdate: boolean = false;
            if ( Engine._stepModeEnabled ) {
                if ( Engine._updateStepFlagged ) {

                    // Set frame time to 1 frame to step once.
                    let frameRate = Engine.game.gameConfig.frameRate;
                    if ( !Zen.Utilities.exists( frameRate ) ) {
                        frameRate = 60.0;
                    }
                    Engine._frameTime = 1.0 / frameRate;
                } else {

                    // If step mode is enabled but the flag has not been set, set time to 0.
                    Engine._frameTime = 0;
                    skipUpdate = true;
                }
            }

            // Skip the engine update if in step mode but not stepping.
            if ( !skipUpdate ) {
                ++Engine._frameNumber;
                Engine.game.update( Engine._frameTime );
                Engine._masterGameObject.update( Engine._frameTime );

                // game fps for metrics
                if ( zenDiagnostics.getDebugMetricsEnabled() ) {
                    Engine._fpsTimeAccum += Engine._frameTime;
                    Engine._numGameFrames++;
                    if ( Engine._fpsTimeAccum > 1.0 ) {
                        Engine._actualGameFps = Engine._numGameFrames;
                        Engine._numGameFrames = 0;
                        Engine._fpsTimeAccum -= 1.0;
                        if ( window.performance ) {
                            Engine._memory = ( window.performance as any ).memory;
                        }
                    }
                }
            }

            // Reset the step flag.
            if ( Engine._stepModeEnabled && Engine._updateStepFlagged ) {
                Engine._updateStepFlagged = false;
            }
        }

        private static updateManagers(): void {
            TimerManager.update( Engine._frameTime );
            BrowserManager.update( Engine._frameTime );
            TweenManager.update( Engine._frameTime );
            AssetManager.update( Engine._frameTime );
            LevelManager.update( Engine._frameTime );
            RenderManager.update( Engine._frameTime );
            MessagePublisher.update( Engine._frameTime );
        }

        /**
         * Creates an asset set for "gameConfig.json", which in turn will load the rest of the assets
         * @param msg The message
         */
        private static loadGameConfig(): void {

            Message.postPriority( ClientServiceMessage.PRELOAD_ASSETS );

            let assetPath = Engine.GAME_CONFIG_FULL_PATH;
            let asset = Zen.AssetManager.getAsset( CoreAsset.GAME_CONFIG );

            // Create the core asset set containing the main game configs.
            const coreAssetSet = new Zen.AssetSet( Engine.CONFIG_ASSET_SET );
            coreAssetSet.state = Zen.AssetState.IN_PROGRESS;
            coreAssetSet.isPreloadedSet = true;

            if ( asset === undefined ) {

                asset = new Zen.Asset( assetPath as string );
                coreAssetSet.addAsset( asset.assetId );
                Zen.AssetManager.addAsset( asset, true );
            }

            Zen.AssetManager.addAssetSet( coreAssetSet );
            Zen.AssetManager.resume();
        }

        /**
         * Handler for "gameConfig.json" asset set being loaded. Read the config, then loads all the other assets that are
         * deemed as "core" assets.
         * @param msg The message
         */
        private static onGameConfigLoaded( msg: IMessage ): boolean {
            let gameConfigData = AssetManager.getAssetData( CoreAsset.GAME_CONFIG );
            let gameConfig = new GameConfig();
            gameConfig.populateFromJson( gameConfigData );

            const coreAssetSet = new Zen.AssetSet( Engine.CORE_ASSET_SET );
            coreAssetSet.state = Zen.AssetState.IN_PROGRESS;
            coreAssetSet.isPreloadedSet = true;

            let clientMode: string = Zen.DataManager.getValue<string>( Zen.DeviceClientInfo.CLIENT_MODE );

            for ( let assetPath of gameConfig.coreAssets ) {
                assetPath = StringUtilities.replace( assetPath, "%LANGUAGE%", LocalizationManager.languageCode );
                assetPath = StringUtilities.replace( assetPath, "%CLIENT_MODE%", clientMode );

                if (
                    ( typeof ( ZenPreloader ) !== "undefined" ) &&
                    ( ZenPreloader.Preloader !== undefined )
                ) {
                    assetPath = StringUtilities.replace( assetPath, "%MODULE_ID%", ZenPreloader.Preloader.moduleId );
                    assetPath = StringUtilities.replace( assetPath, "%CLIENT_ID%", ZenPreloader.Preloader.clientId );
                }

                // Added for compatibility with format in assetCollections.json
                assetPath = StringUtilities.replace( assetPath, "%lang%", LocalizationManager.languageCode );
                assetPath = StringUtilities.replace( assetPath, "%client%", clientMode );

                let shortName = Zen.AssetManager.getIdFromPath( assetPath );
                let asset = Zen.AssetManager.getAsset( shortName );

                if ( asset === undefined ) {
                    asset = new Zen.Asset( assetPath as string );
                    coreAssetSet.addAsset( asset.assetId );
                    Zen.AssetManager.addAsset( asset, true );
                }
            }

            Zen.AssetManager.addAssetSet( coreAssetSet );
            Zen.AssetManager.resume();

            return true;
        }

        /**
         * Handler for core asset set being loaded. Notifies the rest of the engine to proceed.
         * @param msg The message
         */
        private static onCoreAssetSetLoaded( msg: IMessage ): boolean {
            Message.postPriority( ClientServiceMessage.CORE_ASSETS_LOADED );
            return true;
        }
    }
}
