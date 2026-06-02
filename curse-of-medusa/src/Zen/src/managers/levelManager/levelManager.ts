/// <reference path="levelMessages.ts" />

module Zen {

    /**
     * A singleton class which manages levels in Zen.
     */
    export class LevelManager {

        /**
         * Gets or sets whether updates are enabled. Default: true
         */
        public static updatesEnabled: boolean = true;

        private static _levelContainers: ILevelContainer[] = [];
        private static _levelContainerMap: Dictionary<ILevelContainer> = {};
        private static _levelsToDestroy: string[] = [];

        // Dictionary of levelname:className
        private static _registeredLevelClasses: Dictionary<{
            /** Module */
            module: string,
            /** Class name */
            className: string,
            /** Description */
            description: string
        }> = {};

        /**
         * Creates a new level manager instance. Set to private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Destroys this manager and all registered levels in it.
         */
        public static destroy(): void {
            let renderer = RenderManager.getRenderer();

            for ( let lc of LevelManager._levelContainers ) {
                renderer.stage.removeChild( lc );
                lc.unload();
                lc.destroy();
            }

            LevelManager._levelContainers = undefined;
            LevelManager._levelContainerMap = undefined;
            LevelManager._registeredLevelClasses = undefined;
        }

        /**
         * Performs initialization routines on this manager.
         */
        public static initialize(): void {
            let renderer = RenderManager.getRenderer();
            for ( let lc of LevelManager._levelContainers ) {
                renderer.stage.addChild( lc );
            }
        }

        /**
         * Performs required loading routines to prepare the level manager to deal with levels.
         */
        public static load(): void {
            MessagePublisher.subscribe( LevelMessage.LOAD, LevelManager.onMessage );
            MessagePublisher.subscribe( LevelMessage.UNLOAD, LevelManager.onMessage );
            MessagePublisher.subscribe( LevelMessage.UNLOAD_INACTIVE_LEVELS, LevelManager.onMessage );
            MessagePublisher.subscribe( LevelMessage.DESTROY, LevelManager.onMessage );

            // Extract and verify the level configs.
            let asset = Zen.AssetManager.getAssetData( CoreAsset.LEVEL_CONFIG );
            let index: number = 0;
            if ( asset !== undefined ) {
                let configuration: any = asset;

                for ( let c of configuration.levels ) {
                    let levelConfig = c;
                    if ( levelConfig.name === undefined ) {
                        throw new Error( "Level configuration requires a name." );
                    }

                    if ( LevelManager._levelContainerMap[levelConfig.name] === undefined ) {

                        // Inherit behaviors from the global levels config
                        if ( levelConfig.behaviors === undefined ) {
                            levelConfig.behaviors = configuration.behaviors;
                        } else {
                            ObjectUtilities.concatArrayDictionary( levelConfig.behaviors, configuration.behaviors );
                        }

                        // Inherit components from the global levels config
                        if ( levelConfig.components === undefined ) {
                            levelConfig.components = configuration.components;
                        } else {
                            ObjectUtilities.concatArrayDictionary( levelConfig.components, configuration.components );
                        }

                        let container: ILevelContainer = RenderManager.getRenderer().getLevelContainer(); // new LevelContainer();
                        container.index = index++;
                        container.name = levelConfig.name;
                        container.config = levelConfig;

                        LevelManager._levelContainers.push( container );
                        LevelManager._levelContainerMap[container.name] = container;
                    } else {
                        throw new Error( "A level called '" + levelConfig.name + "' has already been loaded once." );
                    }
                }
            } else {
                throw new Error( "Level config not loaded: '" + CoreAsset.LEVEL_CONFIG + "'" );
            }

            // Add in levels that are registered from code using registerLevelClassName
            for ( let key of Object.keys( LevelManager._registeredLevelClasses ) ) {
                if ( LevelManager._levelContainerMap[key] === undefined ) {
                    let container: ILevelContainer = RenderManager.getRenderer().getLevelContainer(); // new LevelContainer();
                    container.index = index++;
                    container.name = key;
                    container.config = {
                        description: LevelManager._registeredLevelClasses[key].description,
                        name: key,
                        renderer: "game"
                    };
                    LevelManager._levelContainers.push( container );
                    LevelManager._levelContainerMap[container.name] = container;
                } else {
                    throw new Error( "A level class named '" + key + "' already exists and has been loaded." );
                }
            }
        }

        /**
         * Performs required unloading routines on the level manager. Also unloads all registered levels.
         */
        public static unload(): void {
            for ( let lc of LevelManager._levelContainers ) {
                lc.unload();
            }
        }

        /**
         * Performs required logic which must be run before the first update call is made.
         */
        public static preupdate(): void {
        }

        /**
         * Updates all registered levels.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public static update( dt: number ): void {
            if ( LevelManager.updatesEnabled ) {
                LevelManager.updateLevels( dt );
            }

            while ( LevelManager._levelsToDestroy.length > 0 ) {
                let levelName = LevelManager._levelsToDestroy.pop();
                LevelManager.destroyLevel( levelName );
            }
        }

        /**
         * Pauses all levels.
         */
        public static pause(): void {
            for ( let lc of LevelManager._levelContainers ) {
                lc.pause();
            }
        }

        /**
         * Resumes all levels.
         */
        public static resume(): void {
            for ( let lc of LevelManager._levelContainers ) {
                lc.resume();
            }
        }

        /**
         * Internal message handler.
         * @param message - Message instance
         * @desc This class utilizes a central message handler, having its subscription callbacks to
         *       onMessage to route processing of the various messages to appropriate methods (or objects).
         *       The base class onMessage will attempt to find a handler of the form "on"+msg.Code method to handle
         *       message processing if the code is not processed within a case or specific if statement.
         * @returns True if the message was handled, false otherwise.
         */
        public static onMessage( message: IMessage ): boolean {
            switch ( message.code ) {
                case LevelMessage.LOAD:
                    if ( message.parcel !== undefined ) {
                        let levels: any = message.parcel;

                        if ( levels instanceof LevelInfoParcel ) {
                            LevelManager.changeLevelState( levels.levelNames );
                        } else if ( Array.isArray( levels ) ) {
                            LevelManager.loadLevels( levels );
                        } else {
                            LevelManager.loadLevels( [String( levels )] );
                        }
                    } return true;
                case LevelMessage.UNLOAD:
                    if ( message.parcel !== undefined ) {
                        let levels: any = message.parcel;

                        if ( levels instanceof LevelInfoParcel ) {
                            LevelManager.unloadLevels( levels.levelNames );
                        } else if ( Array.isArray( levels ) ) {
                            LevelManager.unloadLevels( levels );
                        } else {
                            LevelManager.unloadLevels( [String( levels )] );
                        }
                    }
                    return true;
                case LevelMessage.UNLOAD_INACTIVE_LEVELS:
                    LevelManager.unloadInactiveLevelEntries();
                    return true;
                case LevelMessage.DESTROY:
                    LevelManager.queueLevelDestruction( message.parcel );
                    return true;
            }

            return false;
        }

        /**
         * Checks whether the configuration for a level with the provided name exists, or if it's className is registered.
         * @param levelName The name of the level to be checked.
         * @returns True if the configuration for a level with the name exists, or if it's className is registered; otherwise false.
         */
        public static exists( levelName: string ): boolean {
            return ( LevelManager._levelContainerMap[levelName] !== undefined );
        }

        /**
         * Retrieves the names of all levels from loaded configuration or registered.
         * @returns The names of all registered level configs and classes.
         */
        public static getLevelNames(): string[] {
            let names: string[] = [];
            for ( let lc of LevelManager._levelContainers ) {
                names.push( lc.name );
            }
            return names;
        }

        /**
         * Returns true if the passed name of level has been loaded.
         * @param levelName Name of the level.
         */
        public static levelIsLoaded( levelName: string ): boolean {
            let lc = LevelManager._levelContainerMap[levelName];
            if ( lc !== undefined ) {
                return ( ( lc.level !== undefined ) && ( lc.state > LevelState.LOADING ) && ( lc.state < LevelState.INACTIVE ) );
            }
            return false;
        }

        /**
         * Gets the currently active levels for the current renderer.
         */
        public static getActiveLevels(): ILevel[] {
            let levels: ILevel[] = [];
            for ( let lc of LevelManager._levelContainers ) {
                if ( lc.level !== undefined ) {
                    levels.push( lc.level );
                }
            }

            return levels;
        }

        /**
         * Registers the provided level class name with this level manager. This is for level types which are defined in code.
         * @param moduleName The name of the module to be used.
         * @param levelClassName The name of the class to instantiate.
         */
        public static registerLevelClassName( moduleName: string, levelClassName: string, levelDescription?: string ): void {

            // Stand up a temporary, uninitialized copy of it to extract its name, then save to the dictionary.
            let level: ILevel = new window[moduleName][levelClassName]() as ILevel;
            LevelManager._registeredLevelClasses[level.name] = { module: moduleName, className: levelClassName, description: levelDescription };
        }

        /**
         * Gets the currently active level for the provided renderer by name.
         */
        public static unloadInactiveLevelEntries(): void {
            let levels: string[] = [];
            for ( let lc of LevelManager._levelContainers ) {
                if ( ( lc.state === LevelState.INACTIVE ) && ( lc.level !== undefined ) ) {
                    levels.push( lc.name );
                }
            }
            LevelManager.unloadLevels( levels );
        }

        /**
         * Gets the level container
         * @param levelName the level name
         */
        public static getLevelContainer( levelName: string ): ILevelContainer {
            return LevelManager._levelContainerMap[levelName];
        }

        /**
         * Retrieve the list of assets and asset sets that are required and not loaded for the 
         * given state level configuration.
         * @param stateLevelInfo The state level configuration
         * @param returnPending (Optional) if TRUE, returns only the assets and asset sets that are
         * not done loading
         */
        public static getRequiredAssetsFromState( stateLevelInfo: StateLevelInfoConfig, returnPending?: boolean ): string[] {
            let requiredAssets: string[] = this.getRequiredAssets( stateLevelInfo.levels, returnPending );

            if ( stateLevelInfo.assetSets !== undefined ) {
                for ( let assetSet of stateLevelInfo.assetSets ) {
                    if ( ( returnPending === true ) && Zen.AssetManager.isAssetSetLoaded( assetSet ) ) {
                        continue;
                    }
                    if ( requiredAssets.indexOf( assetSet ) < 0 ) {
                        requiredAssets.push( assetSet );
                    }
                }
            }

            return requiredAssets;
        }

        /**
         * Retrieve the list of assets and asset sets that are required and not loaded for the 
         * given list of levels.
         * @param levelList The list of levels
         * @param returnPending (Optional) if TRUE, returns only the assets and asset sets that are
         * not done loading
         */
        public static getRequiredAssets( levelList: string[], returnPending?: boolean ): string[] {
            let requiredAssets: string[] = [];

            for ( let levelName of levelList ) {
                let levelContainer = LevelManager._levelContainerMap[levelName];
                if ( levelContainer === undefined ) {
                    throw new Error( "LevelManager.getRequiredAssets : Level '" + levelName + "' not found" );
                }
                if ( levelContainer.config === undefined ) {
                    throw new Error( "LevelManager.getRequiredAssets : Level '" + levelName + "' has no configuration" );
                }
                if ( !levelContainer.config.assetSets ) {
                    continue;
                }

                let assetList: string[] = levelContainer.config.assetSets;

                for ( let assetName of assetList ) {
                    if ( requiredAssets.indexOf( assetName ) >= 0 ) {
                        continue;
                    }

                    if ( returnPending === true ) {
                        if (
                            Zen.AssetManager.isAssetLoaded( assetName ) ||
                            Zen.AssetManager.isAssetSetLoaded( assetName )
                        ) {
                            continue;
                        }
                    }

                    requiredAssets.push( assetName );
                }
            }
            return requiredAssets;
        }

        /**
         * Queue a level for destruction. Has to actually be destroyed within the 
         * LevelManager's update loop because... reasons.
         * @param levelName The level name to destroy
         */
        private static queueLevelDestruction( levelName: string ): void {

            if ( LevelManager._levelsToDestroy.indexOf( levelName ) >= 0 ) {
                return;
            }

            let container = LevelManager._levelContainerMap[levelName];
            if ( container !== undefined ) {
                container.isVisible = false;
                LevelManager._levelsToDestroy.push( levelName );
            }
        }

        /**
         * Permanently destroys a level and all references to it
         * @param levelName The level to destroy
         */
        private static destroyLevel( levelName: string ): void {

            // Destroy all references to it
            Zen.StateLevelInfoConfig.destroyLevel( levelName );

            let container = LevelManager._levelContainerMap[levelName];
            if ( container !== undefined ) {
                container.unload();

                LevelManager.deactivateLevel( container );

                delete LevelManager._levelContainerMap[levelName];
                LevelManager._levelContainers.splice( container.index, 1 );

                let renderer = RenderManager.getRenderer();
                renderer.stage.removeChild( container );

                container.destroy();
            }
        }

        private static updateLevels( dt: number ): void {
            let didLoadLevel: boolean = false;
            let needsOrientationChange: boolean = false;

            for ( let container of LevelManager._levelContainers ) {
                if ( container.level ) {
                    switch ( container.state ) {
                        case LevelState.INITIALIZATION_REQUIRED:
                            // $dbg = zenDiagnostics.debug( "Level " + container.name + " is now being set up..." );
                            container.state = LevelState.INITIALIZING;
                            TimingPerformance.ZenPerformance.stampSetupStart( container.name );

                            container.addChild( container.level.root.container );
                            container.level.activate();
                            break;
                        case LevelState.INITIALIZING:
                            container.level.initialize();
                            TimingPerformance.ZenPerformance.stampSetupEnd( container.name );

                            container.state = LevelState.PRELOADING;
                            TimingPerformance.ZenPerformance.stampPreloadStart( container.name );
                            break;
                        case LevelState.PRELOADING:
                            if ( !container.level.preLoading( dt ) ) {
                                // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' is now done loading assets." );
                                container.preloadingCompleted = true;
                                TimingPerformance.ZenPerformance.stampPreloadEnd( container.name );

                                container.state = LevelState.LOADING;
                                TimingPerformance.ZenPerformance.stampLoadStart( container.name );
                            }
                            break;
                        case LevelState.LOADING:
                            if ( !didLoadLevel ) {
                                // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' is loading/creating its scene graph." );
                                container.level.load();
                                TimingPerformance.ZenPerformance.stampLoadEnd( container.name );
                                // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' load/create scene graph completed." );

                                container.state = LevelState.PREUPDATING;
                                container.isVisible = false;
                                didLoadLevel = true;
                            }
                            break;
                        case LevelState.PREUPDATING:
                            // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' preupdating..." );
                            TimingPerformance.ZenPerformance.stampPreupdateStart( container.name );

                            needsOrientationChange = true;

                            container.firstUpdate = false;
                            container.isVisible = false;
                            container.level.preupdate();
                            TimingPerformance.ZenPerformance.stampPreupdateEnd( container.name );

                            container.state = LevelState.UPDATING;
                            // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' is now ready for its update-render cycle." );

                            break;
                        case LevelState.UPDATING:
                            if ( !container.firstUpdate ) {
                                AssetManager.createVirtualAssetSet( LevelMessage.LEVEL_LOADED + container.name );
                                Message.postPriority( LevelMessage.LEVEL_LOADED + container.name );

                                // $dbg = zenDiagnostics.debug( "Level '" + container.name + "' is starting update loop (first update)." );
                                TimingPerformance.ZenPerformance.stampFirstUpdateStart( container.name );
                                container.isVisible = true;
                                container.level.update( dt );
                                TimingPerformance.ZenPerformance.stampFirstUpdateEnd( container.name );

                                container.firstUpdate = true;

                                Zen.Message.post( LevelMessage.LEVEL_PREUPDATE + container.name );
                            } else {
                                container.level.update( dt );
                            }
                            break;
                        case LevelState.UNLOADING:
                            zenDiagnostics.log( "Level '" + container.name + "' is being unloaded and destroyed." );
                            container.level.unload();
                            container.removeChild( container.level.root.container );

                            container.level.destroy();
                            container.level = undefined;
                            container.firstUpdate = false;

                            Message.post( LevelMessage.LEVEL_UNLOADED + container.name );
                            break;
                        case LevelState.INACTIVE:
                            break;
                        default:
                            zenDiagnostics.error( "Level '" + container.name + "' has an unknown state." );
                            break;
                    }
                }
            }

            if ( needsOrientationChange ) {
                // Manually trigger an orientation changed event so the level's objects can adjust.
                BrowserManager.onOrientationChanged();
            }
        }

        private static deactivateLevel( container: ILevelContainer ): void {
            if ( container.state !== LevelState.INACTIVE ) {
                // $dbg = zenDiagnostics.debug( "Found active entry '" + container.name + "'. Deactivating." );
                if ( container.level ) {
                    container.removeChild( container.level.root.container );
                    container.level.deactivate();
                }

                let config = container.config;
                if ( config && config.assetSets ) {
                    AssetManager.deactivateAssetSets( config.assetSets, false );
                }

                container.state = LevelState.INACTIVE;
            }
        }

        private static unloadLevels( levelNames: string[] ): void {

            for ( let levelName of levelNames ) {
                let container = LevelManager._levelContainerMap[levelName];
                if ( container !== undefined ) {
                    LevelManager.deactivateLevel( container );
                    container.state = LevelState.UNLOADING;
                }
            }
        }

        private static loadLevels( levelNames: string[] ): void {
            // Get the config for the level we're changing to and ensure it has a level class registered.
            for ( let levelName of levelNames ) {

                let container = LevelManager._levelContainerMap[levelName];
                if ( container === undefined ) {
                    zenDiagnostics.error( "Attempting to load a level without a container : " + levelName );
                    continue;
                }

                LevelManager.createLevel( container );

                let config: any = container.config;
                if ( config && config.assetSets ) {
                    AssetManager.activateAssetSets( config.assetSets, false );
                }
            }
        }

        /**
         * Changes levels to the list of levels provided.
         * @param loadLevelNames The name of the new levels to load. Any currently loaded levels not included in this list are unloaded.
         * These should be passed in the order in which they are drawn.
         */
        private static changeLevelState( stateLevelNames: string[] ): void {

            // The rendererName must be defined and be valid.
            if ( !Utilities.exists( stateLevelNames ) ) {
                throw new Error( `LevelManager::changeLevelState() - Parameter 'stateLevelNames' is required.` );
            }

            zenDiagnostics.debug( "changeLevelState [load/unload]:", stateLevelNames );

            for ( let container of LevelManager._levelContainers ) {
                if ( stateLevelNames.indexOf( container.name ) < 0 ) {
                    LevelManager.deactivateLevel( container );
                }
            }

            LevelManager.loadLevels( stateLevelNames );
        }

        private static createLevel( container: ILevelContainer ): void {
            if ( container.level === undefined ) {
                if ( LevelManager._registeredLevelClasses[container.name] ) {
                    let classRegister = LevelManager._registeredLevelClasses[container.name];
                    container.level = new window[classRegister.module][classRegister.className](
                        {
                            description: classRegister.description,
                            name: classRegister.className,
                            renderer: "game"
                        },
                        container.index );
                } else {
                    container.level = new BaseLevel( container.config, container.index );
                }
                container.state = LevelState.INITIALIZATION_REQUIRED;
            }
        }
    }
}