module Zen {

    /**
     * A static class which manages asset loading and asset management in Zen.
     */
    export class AssetManager {

        /**
         * Messages used by the asset manager
         */
        // tslint:disable-next-line: naming-convention variable-name
        public static readonly Messages = {
            AssetLoaded: "AssetManager:AssetLoaded",
            AssetSetLoaded: "AssetManager:AssetSetLoaded",
            ProgressBarUpdated: "AssetManager:ProgressBarUpdate",
            LoadRemainingAssets: "AssetManager.LoadRemainingAssets",
        };

        /**
         * Stores a mapping of all registered assets, asset sets, and asset respectively.
         */
        private static _assets: Dictionary<Asset> = {};
        private static _assetSets: Dictionary<AssetSet> = {};
        private static _assetQueue: string[] = [];

        /**
         * Virtual asset set for "game ready" state. Used for intelligent and deferred loading.
         */
        private static readonly ASSET_SET_GAME_READY: string = "AssetSet.GameReady";

        // Properties used for loading
        private static _loaders: Dictionary<BaseAssetLoader[]> = {};
        private static _extensionLoaders: Dictionary<BaseAssetLoader[]> = {};

        // The base asset path for  all assets
        private static _basePath: string = "";
        private static _throttle: number = 0;
        private static _isActive: boolean = false;
        private static _lastProgressBarValue: number = undefined;
        private static _preloaderMinimumPercentage: number = 0;
        private static _preloaderMaxCount: number = 0;
        private static _preloaderRemainingCount: number = 0;
        private static _textureList: string[] = [];
        private static _assetsPendingMarkedLoaded: Asset[] = [];

        /**
         * Constructor marked as private in order to adhere to the singleton pattern.
         */
        private constructor() {
        }

        /**
         * Destroys all references in the asset manager.
         */
        public static destroy(): void {
            if ( AssetManager._assets !== undefined ) {
                for ( let key of Object.keys( AssetManager._assets ) ) {
                    let asset = AssetManager._assets[key];
                    if ( asset.destroy !== undefined ) {
                        asset.destroy( asset );
                        asset.destroy = undefined;
                    }
                    asset.assetData = undefined;
                }
                AssetManager._assets = undefined;
            }

            AssetManager._assetSets = undefined;
            AssetManager._loaders = undefined;
            AssetManager._assetQueue = undefined;
            AssetManager._textureList = undefined;
        }

        /**
         * Adds an asset to the asset collection
         * @param asset The asset to add to the collection
         */
        public static addAsset( asset: Asset, queueLoading?: boolean ): void {
            if ( AssetManager._assets[asset.assetId] !== undefined ) {
                zenDiagnostics.warn( `AssetManager::addAsset() - Asset "${asset.assetId}" already exists in asset collection, replacing.` );
            }

            AssetManager._assets[asset.assetId] = asset;
            if ( asset.state === AssetState.COMPLETED ) {
                AssetManager.setAssetAsLoaded( asset );
            } else if ( asset.state !== AssetState.AWAITING_DEFERRED_PROCESSING && queueLoading === true ) {
                AssetManager.loadAsset( asset );
            }
        }

        /**
         * Adds an asset set definition to the collection
         * @param assetSet The asset set to add to the collection
         */
        public static addAssetSet( assetSet: AssetSet ): void {
            if ( AssetManager._assetSets[assetSet.setId] !== undefined ) {
                throw new Error( `AssetManager::addAssetSet() - Asset set "${assetSet.setId}" already exists in collection.` );
            }

            AssetManager._assetSets[assetSet.setId] = assetSet;
            if ( assetSet.isPreloadedSet ) {
                AssetManager._preloaderMaxCount += assetSet.assetCount;
                AssetManager._preloaderRemainingCount += assetSet.assetCount;
            }
        }

        /**
         * Removes an asset set from the asset manager. Used when an asset set is absolutely positively not needed
         * (such as the intro screen when it's not visible).
         * NOTE: Will throw an exception if an attempt is made to remove a set that is IN_PROGRESS.
         * @param setId The set ID to remove
         * @returns TRUE if successfully removed
         */
        public static removeAssetSet( setId: string ): boolean {
            let set = AssetManager._assetSets[setId];
            if ( set ) {
                if ( set.state === AssetState.IN_PROGRESS ) {
                    throw new Error( "AssetManager.removeAssetSet: Attempting to remove a set that is IN_PROGRESS : " + setId );
                } else {
                    delete AssetManager._assetSets[setId];
                    return true;
                }
            } else {
                zenDiagnostics.warn( "AssetManager.removeAssetSet: Attempting to remove non-existent set : " + setId );
                return false;
            }
        }

        /**
         * Stores a texture ID in the texture array. Used by components such as MovieClip to determine the frame ID array
         * @param id The texture ID to add to the array
         */
        public static addTextureName( id: string ): void {
            if ( AssetManager._textureList.indexOf( id ) < 0 ) {
                AssetManager._textureList.push( id );
            }
        }

        /**
         * Configure the asset manager. Adds all the assets in the configuration to the collection as "pending".
         * @param jsonConfig The configuration data
         */
        public static configure( jsonConfig: any, pathMap?: Dictionary<string> ): void {

            if ( jsonConfig !== undefined ) {

                // Throttle rate -- how many assets can be loaded per update tick. Numbers below 0 disable throttling.
                if ( jsonConfig.throttle !== undefined ) {
                    AssetManager._throttle = Number( jsonConfig.throttle );
                }

                // Parse asset sets
                if ( jsonConfig.sets !== undefined ) {
                    const clientMode = DataManager.getValue<string>( DeviceClientInfo.CLIENT_MODE );

                    let languageCode: string = ( ( pathMap !== undefined ) ? pathMap.LANGUAGE : undefined );
                    if ( !languageCode ) {
                        languageCode = "en";
                    }

                    for ( let setConfig of jsonConfig.sets ) {

                        if ( setConfig.name === undefined ) {
                            throw new Error( "Asset set must have a name value!" );
                        }
                        if ( setConfig.assets === undefined ) {
                            throw new Error( "Asset set must have assets!" );
                        }

                        // Determine if this asset set should be loaded. If the set has a `mode` that is undefined, or a mode that is matching
                        // our current client mode, it is allowed to load. Otherwise it will be skipped.
                        if ( ( setConfig.mode !== undefined ) && ( setConfig.mode !== clientMode ) ) {
                            continue;
                        }
                        if ( setConfig.languages !== undefined ) {
                            if ( setConfig.languages.include && ( setConfig.languages.include.indexOf( languageCode ) < 0 ) ) {
                                continue;
                            }
                            if ( setConfig.languages.exclude && ( setConfig.languages.exclude.indexOf( languageCode ) >= 0 ) ) {
                                continue;
                            }
                        }

                        if ( Utilities.exists( setConfig.loadConditions ) ) {
                            const loadConditions = new Conditional( setConfig.loadConditions );
                            if ( !loadConditions.evaluate() ) {
                                continue;
                            }
                        }

                        const assetSet = new AssetSet();
                        assetSet.setId = setConfig.name;
                        assetSet.isPreloadedSet = ( setConfig.preload === true );
                        assetSet.loadOnDemand = ( setConfig.loadOnDemand === true );

                        for ( let assetData of setConfig.assets ) {
                            let assetId: string;
                            let asset: Asset;

                            if ( typeof assetData === "string" ) {
                                let url = String( assetData );

                                if ( pathMap !== undefined ) {
                                    for ( let key of Object.keys( pathMap ) ) {
                                        url = StringUtilities.replace( url, "{" + key + "}", pathMap[key] );
                                        url = StringUtilities.replace( url, "%" + key + "%", pathMap[key] );
                                    }
                                }
                                assetId = AssetManager.getIdFromPath( url );

                                asset = AssetManager.getAsset( assetId );
                                if ( asset === undefined ) {
                                    asset = new Asset( url, assetId );
                                    AssetManager.addAsset( asset );
                                }
                            } else {
                                if ( assetData.path === undefined ) {
                                    throw new Error( "Asset must have path value!" );
                                }

                                if ( ( assetData.mode !== undefined ) && ( assetData.mode !== clientMode ) ) {
                                    continue;
                                }
                                if ( assetData.languages !== undefined ) {
                                    if ( assetData.languages.include && ( assetData.languages.include.indexOf( languageCode ) < 0 ) ) {
                                        continue;
                                    }
                                    if ( assetData.languages.exclude && ( assetData.languages.exclude.indexOf( languageCode ) >= 0 ) ) {
                                        continue;
                                    }
                                }

                                if ( Utilities.exists( assetData.loadConditions ) ) {
                                    const loadConditions = new Conditional( assetData.loadConditions );
                                    if ( !loadConditions.evaluate() ) {
                                        continue;
                                    }
                                }

                                let url: string = String( assetData.path );
                                if ( pathMap !== undefined ) {
                                    for ( let key of Object.keys( pathMap ) ) {
                                        url = StringUtilities.replace( url, "{" + key + "}", pathMap[key] );
                                        url = StringUtilities.replace( url, "%" + key + "%", pathMap[key] );
                                    }
                                }
                                assetId = AssetManager.getIdFromPath( url );

                                // Create the asset only if it doesn't exist; if it does, assume it was preloaded
                                asset = AssetManager.getAsset( assetId );
                                if ( asset === undefined ) {
                                    asset = new Asset( url, assetId, assetData.type, assetData.args );
                                    asset.dependencies = assetData.dependencies;
                                    asset.framesBeforeMarkedLoaded = assetData.framesBeforeMarkedLoaded;

                                    /* DEBUG_START */
                                    asset.debugDelaySeconds = assetData.debugDelaySeconds || 0;
                                    asset.debugDelayMessageCode = assetData.debugDelayMessageCode;
                                    asset.debugDelayProcessingMessageCode = assetData.debugDelayProcessingMessageCode;

                                    const debugDelaySecondsValid = asset.debugDelaySeconds > 0;
                                    const debugDelayMessageCodeValid = Zen.Utilities.exists( asset.debugDelayMessageCode );
                                    const debugDelayProcessingMessageCodeValid = Zen.Utilities.exists( asset.debugDelayProcessingMessageCode );

                                    if ( ( Number( debugDelaySecondsValid ) +
                                        Number( debugDelayMessageCodeValid ) +
                                        Number( debugDelayProcessingMessageCodeValid ) ) > 1 ) {
                                        throw new Error( "Can only define one of 'debugDelaySeconds', 'debugDelayMessageCode', or 'debugDelayProcessingMessageCode' for an asset" );
                                    }
                                    /* DEBUG_END */

                                    AssetManager.addAsset( asset );
                                }
                            }
                            if ( !asset || ( asset.state !== AssetState.COMPLETED ) ) {
                                assetSet.addAsset( assetId );
                            }
                        }

                        if ( setConfig.dependencies !== undefined ) {
                            assetSet.dependencies = setConfig.dependencies;
                        }

                        if ( ( assetSet.assetList.length === 0 ) && !assetSet.dependencies ) {
                            assetSet.state = AssetState.COMPLETED;
                        }

                        AssetManager.addAssetSet( assetSet );
                    }
                }
            }

            MessagePublisher.subscribe( AssetManager.Messages.LoadRemainingAssets, AssetManager.onMessage );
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
                case AssetManager.Messages.LoadRemainingAssets:
                    AssetManager.activateAllAssetSets();
                    return true;
            }
            return false;
        }

        /**
         * Returns an asset from the asset collection.
         * @param assetId The unique ID of the asset.
         * @param onlyIfLoaded (Optional) If TRUE, will only return the asset reference if it exists and is loaded.
         * @returns The asset reference.
         */
        public static getAsset( assetId: string, onlyIfLoaded?: boolean ): Asset {
            if ( ( onlyIfLoaded === true ) && ( !AssetManager._assets[assetId] || ( AssetManager._assets[assetId].state !== AssetState.COMPLETED ) ) ) {
                return undefined;
            }

            return AssetManager._assets[assetId];
        }

        /**
         * Retrieves the raw data relating to the asset.
         * @param assetId The unique ID of the asset
         * @returns The raw asset data. If the asset has not been loaded, it returns undefined.
         */
        public static getAssetData( assetId: string ): any {
            if ( ( AssetManager._assets[assetId] !== undefined ) && ( AssetManager._assets[assetId].state === AssetState.COMPLETED ) ) {
                return AssetManager._assets[assetId].assetData;
            }

            return undefined;
        }

        /**
         * Returns the fully qualified path for an asset. Used in places where assets are loaded only as a URL
         * reference and handled by the browser internally
         * @param path The short URL for the asset to be retrieved
         * @returns The fully qualified path for a given asset
         */
        public static getAssetPath( path: string ): string {
            let fullPath: string = String( AssetManager._basePath );
            if ( fullPath.substr( -1 ) !== "/" ) {
                fullPath += "/";
            }
            fullPath += path;
            return fullPath;
        }

        /**
         * Returns an asset set from the collection
         * @param setId The unique ID of the asset set
         * @returns The asset set reference
         */
        public static getAssetSet( setId: string ): AssetSet {
            return AssetManager._assetSets[setId];
        }

        /**
         * Gets the simple asset ID from a full path
         * @param url The full path of the asset
         */
        public static getIdFromPath( url: string ): string {
            let pathParts: string[] = url.split( "/" );
            return pathParts[pathParts.length - 1];
        }

        /**
         * Returns a sorted list of frames that have the same prefix.
         * @param prefix The prefix of frames to retrieve
         */
        public static getTextureList( prefix: string ): string[] {
            let list: string[] = [];

            for ( let id of AssetManager._textureList ) {
                if ( id.indexOf( prefix ) === 0 ) {
                    list.push( id );
                }
            }

            list.sort();
            return list;
        }

        /**
         * Initialize the asset manager
         */
        public static initialize(): void {
            AssetManager._isActive = true;
        }

        /**
         * Checks whether an asset has been loaded.
         * @param assetId The unique ID of the asset.
         * @returns TRUE if the asset with the specified ID is loaded.
         */
        public static isAssetLoaded( assetId: string ): boolean {
            return ( ( AssetManager._assets[assetId] !== undefined ) && ( AssetManager._assets[assetId].state === AssetState.COMPLETED ) );
        }

        /**
         * Checks whether an asset set has been loaded.
         * @param assetSetId The unique ID of the asset set.
         * @returns TRUE if the asset set with the specified ID is completely loaded.
         */
        public static isAssetSetLoaded( assetSetId: string ): boolean {
            return ( ( AssetManager._assetSets[assetSetId] !== undefined ) && ( AssetManager._assetSets[assetSetId].state === AssetState.COMPLETED ) );
        }

        /**
         * Pauses the asset manager's processing of pending assets. Does not stop assets that may have already been
         * requested.
         */
        public static pause(): void {
            AssetManager._isActive = false;
        }

        /**
         * Registers a new asset loader in to the asset manager
         * @param loader The asset loader to be registered
         */
        public static registerAssetLoader( loader: BaseAssetLoader ): void {
            if ( AssetManager._loaders[loader.assetType] === undefined ) {
                AssetManager._loaders[loader.assetType] = [];
            }
            AssetManager._loaders[loader.assetType].push( loader );
        }

        /**
         * Registers a new asset loader in to the asset manager, using a given extension
         * @param loader The asset loader to be registered
         * @param extension The extension to bind this loader to
         */
        public static registerExtensionLoader( loader: BaseAssetLoader, extension: string ): void {
            if ( AssetManager._extensionLoaders[extension] === undefined ) {
                AssetManager._extensionLoaders[extension] = [];
            }
            AssetManager._extensionLoaders[extension].push( loader );
        }

        /**
         * Resumes the asset manager's processing of pending assets
         */
        public static resume(): void {
            AssetManager._isActive = true;
        }

        /**
         * Sets the base path that prefixes all the asset paths. This is normally blank ("") on localhost, but provided
         * by the V API to properly map where assets actually are (such as environments where they are hosted on a CDN).
         * @param path The URL where assets are contained
         */
        public static setBasePath( path: string ): void {
            AssetManager._basePath = String( path ); // Safety precaution
        }

        /**
         * Sets an asset as "loaded" in the asset manager. Also sends any relevant messages and checks if any sets have
         * been completed.
         * @param asset The asset that is done loading
         */
        public static setAssetAsLoaded( asset: Asset ): void {

            // If the asset has the variable set, add it to the pending list to be marked loaded later
            if ( asset.framesBeforeMarkedLoaded > 0 ) {
                AssetManager._assetsPendingMarkedLoaded.push( asset );
                return;
            }

            /* DEBUG_START */
            if ( asset.debugDelaySeconds > 0 ) {
                setTimeout( () => {
                    AssetManager.setAssetAsLoadedImpl( asset );
                }, asset.debugDelaySeconds * 1000 );

                return;
            }

            if ( Zen.Utilities.exists( asset.debugDelayMessageCode ) ) {
                const subId = MessagePublisher.subscribe( asset.debugDelayMessageCode, () => {
                    AssetManager.setAssetAsLoadedImpl( asset );
                    MessagePublisher.unsubscribe( subId );
                    return true;
                } );

                return;
            }
            /* DEBUG_END */

            AssetManager.setAssetAsLoadedImpl( asset );
        }

        /**
         * The asset manager's update loop. As it stands now, will only request ONE new asset each update tick. If
         * there are no pending assets, it will automatically turn itself off and must be resumed.
         * @param delta The delta time since the last update
         */
        public static update( delta: number ): void {
            if ( AssetManager._isActive ) {

                // Check for any assets that are pending to be marked loaded
                for ( let i = AssetManager._assetsPendingMarkedLoaded.length - 1; i >= 0; --i ) {
                    let asset = AssetManager._assetsPendingMarkedLoaded[i];
                    asset.framesBeforeMarkedLoaded--;
                    if ( asset.framesBeforeMarkedLoaded === 0 ) {
                        AssetManager.setAssetAsLoadedImpl( asset );
                        AssetManager._assetsPendingMarkedLoaded.splice( i, 1 );
                    }
                }

                AssetManager.scanPendingAssets();

                if ( AssetManager._assetQueue.length > 0 ) {
                    let maxCount = ( ( AssetManager._throttle > 0 ) ? AssetManager._throttle : 9999 );
                    while ( ( AssetManager._assetQueue.length > 0 ) && ( maxCount > 0 ) ) {
                        let assetId = AssetManager._assetQueue.pop();
                        let asset = AssetManager._assets[assetId];
                        if ( asset !== undefined ) {
                            AssetManager.loadAsset( asset );
                        }
                        maxCount--;
                    }
                }
            }
        }

        /**
         * Increase the reference count on the provided asset sets
         * @param setList The list of asset sets
         */
        public static activateAssetSets( setList: string[], reportErrors: boolean ): void {
            let tempSetList: string[] = AssetManager.buildSetDependencyList( setList, reportErrors );

            for ( let setId of tempSetList ) {
                let assetSet = AssetManager._assetSets[setId];
                if ( assetSet === undefined ) {
                    if ( reportErrors ) {
                        throw new Error( "AssetManager.activateAssetSets: Unknown asset set : " + setId );
                    }
                    continue;
                }

                if ( assetSet.state === AssetState.COMPLETED ) {
                    continue;
                }

                assetSet.referenceCount++;
                if ( assetSet.state === AssetState.PENDING ) {
                    assetSet.state = AssetState.IN_PROGRESS;
                }
                if ( assetSet.state === AssetState.IN_PROGRESS ) {
                    AssetManager.resume();
                }
            }
        }

        /**
         * Turns on all asset sets to start loading immediately (respecting dependencies, of course).
         * This is called in response to "GameReady" so that all secondary assets are set to load.
         * Respects configSetting "maxAssetLoadLevel" when set to "initial" or "secondary" to stop
         * loading at that tier (for testing). Use "full" or omit to load everything.
         *
         * **NOTE #1**: At this point, reference counting should be irrelevant. Max out the reference counters
         * so that everything loads without hesitation.
         *
         * **NOTE #2**: This will likely change as individual levels may prioritize what secondary assets they
         * may need.
         */
        public static activateAllAssetSets(): void {
            let maxLevel: string = "full";
            try {
                if ( Engine.game !== undefined && Engine.game.gameConfig !== undefined ) {
                    maxLevel = Engine.getConfigSetting<string>( "maxAssetLoadLevel", "full" ) || "full";
                }
            } catch ( e ) {
                // Config not ready; load everything
            }

            for ( let setId of Object.keys( AssetManager._assetSets ) ) {
                let assetSet = AssetManager._assetSets[setId];

                if ( ( assetSet.state !== AssetState.COMPLETED ) && !assetSet.loadOnDemand ) {
                    if ( !AssetManager.isAssetSetAllowedAtLoadLevel( setId, maxLevel ) ) {
                        continue;
                    }
                    assetSet.referenceCount = 99999;
                    assetSet.state = AssetState.IN_PROGRESS;
                    AssetManager.resume();
                }
            }

            AssetManager.createVirtualAssetSet( AssetManager.ASSET_SET_GAME_READY );
        }

        /**
         * Returns true if the asset set should be activated for the given max load level.
         * Used when maxAssetLoadLevel config is "initial" or "secondary" to stop loading at that tier.
         * @param setId Asset set id (e.g. Game.AssetSetNames.BASE_SECONDARY)
         * @param maxLevel "initial" | "secondary" | "full"
         */
        private static isAssetSetAllowedAtLoadLevel( setId: string, maxLevel: string ): boolean {
            if ( maxLevel === "full" || !maxLevel ) {
                return true;
            }
            const idUpper = setId.toUpperCase();
            if ( maxLevel === "initial" ) {
                return idUpper.indexOf( "SECONDARY" ) < 0 && idUpper.indexOf( "TERTIARY" ) < 0;
            }
            if ( maxLevel === "secondary" ) {
                return idUpper.indexOf( "TERTIARY" ) < 0;
            }
            return true;
        }

        /**
         * Decrease the reference count on the provided asset sets
         * @param setList The list of asset sets
         */
        public static deactivateAssetSets( setList: string[], reportErrors: boolean ): void {
            let tempSetList: string[] = AssetManager.buildSetDependencyList( setList, reportErrors );

            for ( let setId of tempSetList ) {
                if ( setId === AssetManager.ASSET_SET_GAME_READY ) {
                    // Virtual set... move along now... - DF
                    continue;
                }

                let assetSet = AssetManager._assetSets[setId];
                if ( assetSet === undefined ) {
                    if ( reportErrors ) {
                        throw new Error( "AssetManager.deactivateAssetSets: Unknown asset set : " + setId );
                    }
                    continue;
                }

                if ( assetSet.state !== AssetState.IN_PROGRESS ) {
                    continue;
                }

                if ( assetSet.referenceCount > 0 ) {
                    assetSet.referenceCount--;
                }
                if ( assetSet.referenceCount === 0 ) {
                    if ( assetSet.assetList ) {
                        for ( let assetId of assetSet.assetList ) {
                            let index = AssetManager._assetQueue.indexOf( assetId );
                            if ( index >= 0 ) {
                                AssetManager._assetQueue.splice( index, 1 );
                            }
                        }
                    }
                    assetSet.state = AssetState.PENDING;
                }
            }
        }

        /**
         * Returns TRUE if the asset manager is done loading any assets that were pending
         */
        public static get allAssetsLoaded(): boolean {
            for ( let setId of Object.keys( AssetManager._assetSets ) ) {
                let assetSet = AssetManager._assetSets[setId];
                if ( assetSet.state !== AssetState.COMPLETED ) {
                    return false;
                }
            }
            return true;
        }

        /**
         * Creates a "virtual" asset set. Used for dependency management.
         * @param setId The asset set ID
         * @param postPriority (Optional) TRUE if the asset set completion is to be posted as priority. FALSE by default.
         */
        public static createVirtualAssetSet( setId: string, postPriority: boolean = false ): AssetSet {
            let assetSet: AssetSet = AssetManager._assetSets[setId];

            if ( assetSet !== undefined ) {
                if ( assetSet.state === AssetState.COMPLETED ) {
                    return assetSet;
                }
                if ( assetSet.state === AssetState.PENDING ) {
                    throw new Error( "AssetManager.createVirtualAssetSet : Asset set '" + setId + "' already exists and is pending" );
                }

                assetSet.state = AssetState.COMPLETED;
            } else {
                assetSet = new AssetSet( setId );
                assetSet.state = AssetState.COMPLETED;
                AssetManager.addAssetSet( assetSet );
            }

            if ( postPriority === true ) {
                Message.postPriority( AssetManager.Messages.AssetSetLoaded, assetSet );
                Message.postPriority( AssetManager.Messages.AssetSetLoaded + ":" + assetSet.setId, assetSet );
            } else {
                Message.post( AssetManager.Messages.AssetSetLoaded, assetSet );
                Message.post( AssetManager.Messages.AssetSetLoaded + ":" + assetSet.setId, assetSet );
            }

            return assetSet;
        }

        /**
         * Adds preloaded assets to the asset manager
         * @param collection The asset collection
         */
        public static addPreloadedAssets( assetCollection: Dictionary<any>, basePercentage?: number ): void {
            for ( let assetType of Object.keys( assetCollection ) ) {
                for ( let assetId of Object.keys( assetCollection[assetType] ) ) {
                    if ( AssetManager.getAsset( assetId ) !== undefined ) {
                        zenDiagnostics.warn( "AssetManager.addPreloadedAssets: Asset already exists : " + assetId );
                        continue;
                    }
                    const assetData = ( assetCollection[assetType] as Dictionary<any> )[assetId];
                    switch ( assetType ) {
                        case AssetType.JSON: {
                            let asset = new Asset( undefined, assetId, AssetType.JSON );
                            asset.assetData = assetData;
                            Zen.ObjectUtilities.replaceComplexStrings( asset.assetData );
                            asset.state = AssetState.COMPLETED;
                            AssetManager.addAsset( asset );
                            break;
                        }
                        case AssetType.ASSET_COLLECTION: {
                            let asset = new Asset( undefined, assetId, AssetType.ASSET_COLLECTION );
                            asset.assetData = assetData;

                            const assetLoader = new AssetCollectionAssetLoader();
                            if ( assetLoader.processAssetCollection( asset ) ) {
                                asset.state = AssetState.COMPLETED;
                            } else {
                                asset.state = AssetState.AWAITING_DEFERRED_PROCESSING;
                            }

                            AssetManager.addAsset( asset );
                            break;
                        }
                    }
                }
            }

            if ( basePercentage !== undefined ) {
                AssetManager._preloaderMinimumPercentage = Number( basePercentage );
            }
        }

        /* DEBUG_START */
        /**
         * Debug utility method, meant to be invoked from the console directly, which will print out any assetSets
         * that have not been marked completed yet, and any dependencies those sets have.
         * Also calls the same utility method on AssetCollectionAssetLoader, which may have pending assets of it's own
         * Meant to help debug when asset dependencies are not set up correctly
         */
        public static debugPrintPendingAssets() {

            Zen.Diagnostics.info( "*********************************************************" );
            Zen.Diagnostics.info( "AssetSets not marked completed, and their dependencies..." );

            // create a filtered set of any assets that have not been marked completed
            const pendingSet = ObjectUtilities.filter<AssetSet>( AssetManager._assetSets, ( k, v ) => v.state < AssetState.COMPLETED );

            // print out map of the set, with only the relevant info
            Zen.Diagnostics.info( Object.keys( pendingSet ).map( ( key ) => ( {
                name: pendingSet[key].setId,
                dependencies: JSON.stringify( pendingSet[key].dependencies )
            } ) ) );

            // invoke the AssetCollectionAssetLoader version, which may also have dependency issues
            AssetCollectionAssetLoader.debugPrintPendingAssets();

            Zen.Diagnostics.info( "*********************************************************" );
        }
        /* DEBUG_END */

        /*****************************************************************************************/

        /**
         * Build a list of sets to activate/deactivating, iterating through all dependencies as needed
         * @param setList The original list of assets
         */
        private static buildSetDependencyList( setList: string[], reportErrors: boolean ): string[] {
            let tempSetList: string[] = setList.slice();

            // This navigates the dependencies of all activated sets, ensuring that all the dependencies are
            // set to load as well.
            for ( let setId of tempSetList ) {
                if ( setId === AssetManager.ASSET_SET_GAME_READY ) {
                    // Virtual set... move along now... - DF
                    continue;
                }

                let assetSet = AssetManager._assetSets[setId];

                if ( assetSet === undefined ) {
                    if ( reportErrors ) {
                        throw new Error( "AssetManager.buildSetDependencyList: Unknown asset set : " + setId );
                    }
                    continue;
                }

                if ( assetSet.dependencies !== undefined ) {
                    for ( let dependentSetId of assetSet.dependencies ) {
                        let dependentSet = AssetManager._assetSets[dependentSetId];

                        // Verify that the AssetManager is aware of the existence of the assetSet we are about to wait for.
                        // Otherwise, we will be waiting forever without an error message.
                        Zen.assert( Zen.Utilities.exists( dependentSet ),
                            `setting "${dependentSetId}" as a dependency for assetSet:"${assetSet.setId}", but does not exist in the assetManager.` );

                        if ( tempSetList.indexOf( dependentSetId ) < 0 ) {
                            tempSetList.push( dependentSetId );
                        }
                    }
                }
            }

            return tempSetList;
        }

        /**
         * Checks whether an asset has dependencies or not
         * @param asset The asset
         * @returns TRUE if the asset still has dependencies
         */
        private static checkAssetDependencies( asset: Asset ): boolean {
            if ( asset.dependencies ) {
                let i = 0;
                while ( i < asset.dependencies.length ) {
                    if ( AssetManager.isAssetLoaded( asset.dependencies[i] ) || AssetManager.isAssetSetLoaded( asset.dependencies[i] ) ) {
                        asset.dependencies.splice( i, 1 );
                    } else {
                        i++;
                    }
                }
                if ( asset.dependencies.length === 0 ) {
                    asset.dependencies = undefined;
                } else {
                    return true;
                }
            }
            return false;
        }

        /**
         * Checks whether an asset set has dependencies or not
         * @param assetSet The asset set
         * @returns TRUE if the asset still has dependencies
         */
        private static checkAssetSetDependencies( assetSet: AssetSet ): boolean {
            if ( assetSet.dependencies ) {
                let i = 0;
                while ( i < assetSet.dependencies.length ) {
                    if ( AssetManager.isAssetLoaded( assetSet.dependencies[i] ) || AssetManager.isAssetSetLoaded( assetSet.dependencies[i] ) ) {
                        assetSet.dependencies.splice( i, 1 );
                    } else {
                        i++;
                    }
                }
                if ( assetSet.dependencies.length === 0 ) {
                    assetSet.dependencies = undefined;
                } else {
                    return true;
                }
            }
            return false;
        }

        /**
         * Scan for any assets in the pending queue and load them as needed.
         * Prioritizes sets with higher reference counts.
         */
        private static scanPendingAssets(): void {
            let isCompleted: boolean = true;
            let setList: string[] = [];
            let highestReferenceCount: number = 0;

            // Scan the sets and build a list of sets we can load, then calculate the highest ref count
            for ( let key of Object.keys( AssetManager._assetSets ) ) {
                let assetSet = AssetManager._assetSets[key];

                if ( assetSet.state !== AssetState.COMPLETED ) {
                    isCompleted = false;
                }

                if ( assetSet.state !== AssetState.IN_PROGRESS ) {
                    continue;
                }
                if ( AssetManager.checkAssetSetDependencies( assetSet ) ) {
                    continue;
                }
                if ( !assetSet.assetList || ( assetSet.assetList.length === 0 ) ) {

                    // This assetSet's dependencies are loaded and it defines no assets of its own, therefore it is complete and needs to
                    // signal that. If this were the last pending asset then isCompleted will remain false on this pass but will become
                    // true on the next call into scanPendingAssets.
                    assetSet.state = AssetState.COMPLETED;
                    Message.postPriority( AssetManager.Messages.AssetSetLoaded, assetSet );
                    Message.postPriority( AssetManager.Messages.AssetSetLoaded + ":" + assetSet.setId, assetSet );
                    continue;
                }

                let assetList = assetSet.scanAssets();
                if ( assetList === undefined ) {
                    continue;
                }

                if ( assetSet.referenceCount > highestReferenceCount ) {
                    highestReferenceCount = assetSet.referenceCount;
                }
                setList.push( assetSet.setId );
            }

            // Scan the sets that match the highest ref count
            for ( let setId of setList ) {
                let assetSet = AssetManager._assetSets[setId];

                if ( assetSet.referenceCount < highestReferenceCount ) {
                    continue;
                }

                let assetList = assetSet.scanAssets();
                if ( assetList !== undefined ) {
                    for ( let asset of assetList ) {
                        if ( AssetManager.checkAssetDependencies( asset ) ) {
                            continue;
                        }

                        if ( AssetManager._assetQueue.indexOf( asset.assetId ) < 0 ) {
                            AssetManager._assetQueue.push( asset.assetId );
                        }
                    }
                }
            }

            if ( isCompleted ) {
                zenDiagnostics.log( `AssetManager has loaded all assets, deactivating` );
            }

            AssetManager._isActive = !isCompleted;
        }

        /**
         * Begins loading an asset by calling its respective loader. It will iterate through all the loaders by asset
         * type until one acknowledges the load by returning TRUE if the asset doesn't have an asset type specified.
         * @param asset The asset to be loaded.
         */
        private static loadAsset( asset: Asset ): void {
            if ( asset !== undefined ) {

                if ( asset.state === AssetState.PENDING ) {
                    let actualUrl: string = AssetManager.getAssetPath( asset.url );
                    let loaderList: BaseAssetLoader[];

                    // Automatically find appropriate asset loaders if the asset doesn't have a type set.
                    if ( asset.assetType === undefined ) {
                        loaderList = [];
                        for ( let extension in AssetManager._extensionLoaders ) {

                            // Find all extension loaders that match this asset's extension.
                            if ( StringUtilities.endsWith( asset.assetId, extension ) ) {
                                loaderList = loaderList.concat( AssetManager._extensionLoaders[extension] );
                            }
                        }
                    } else {
                        loaderList = AssetManager._loaders[asset.assetType];
                    }

                    // Test each loader to see if it properly requests the asset.
                    if ( loaderList ) {
                        for ( let loader of loaderList ) {
                            if ( loader.request( asset, actualUrl ) ) {
                                zenDiagnostics.info( "Asset loaded through " + loader.loaderId + " : " + asset.assetId );

                                // Since we requested correctly we assume this loader represents this asset's type.
                                if ( asset.assetType === undefined ) {
                                    asset.assetType = loader.assetType;
                                }

                                asset.state = AssetState.IN_PROGRESS;
                                break;
                            }
                        }
                    }

                    // The asset would've been marked as loading at this point if an appropriate loader was found.
                    if ( asset.state !== AssetState.IN_PROGRESS ) {
                        zenDiagnostics.error( `AssetManager::loadAsset() - Asset has no corresponding loader: ${asset.assetId} / ${asset.assetType}` );
                    }
                } else {
                    AssetManager.setAssetAsLoaded( asset );
                }
            }
        }

        /**
         * Sets an asset as "loaded" in the asset manager. Also sends any relevant messages and checks if any sets have
         * been completed.
         * @param asset The asset that is done loading
         */
        private static setAssetAsLoadedImpl( asset: Asset ): void {

            if ( AssetManager._assets[asset.assetId] !== undefined ) {
                let progressBarChanged: boolean = false;

                asset.state = AssetState.COMPLETED;
                AssetManager._assets[asset.assetId] = asset;

                Message.postPriority( AssetManager.Messages.AssetLoaded, asset );
                Message.postPriority( AssetManager.Messages.AssetLoaded + ":" + asset.assetId, asset );

                // Scan the asset sets, marking sets as completed if no assets remain
                for ( let setId of Object.keys( AssetManager._assetSets ) ) {
                    let set = AssetManager._assetSets[setId];
                    if ( set.removeAsset( asset.assetId ) ) {

                        if ( set.isPreloadedSet && ( AssetManager._preloaderRemainingCount > 0 ) ) {
                            AssetManager._preloaderRemainingCount--;
                            progressBarChanged = true;
                        }

                        if ( set.assetCount === 0 ) {
                            set.state = AssetState.COMPLETED;
                            Message.postPriority( AssetManager.Messages.AssetSetLoaded, set );
                            Message.postPriority( AssetManager.Messages.AssetSetLoaded + ":" + set.setId, set );
                        }
                    }
                }

                // Calculate the progress bar percentage and send a message if the value changed
                if ( progressBarChanged && ( AssetManager._preloaderMaxCount !== undefined ) ) {
                    let progressPercent = (
                        ( AssetManager._preloaderMaxCount === 0 ) ? 0.0 : Math.floor(
                            AssetManager._preloaderRemainingCount * ( 95.0 - AssetManager._preloaderMinimumPercentage ) / AssetManager._preloaderMaxCount
                        )
                    ) + AssetManager._preloaderMinimumPercentage;

                    progressPercent = Math.max( Math.min( progressPercent, 100.0 ), 0.0 );
                    if ( ( AssetManager._lastProgressBarValue === undefined ) || ( progressPercent > AssetManager._lastProgressBarValue ) ) {
                        AssetManager._lastProgressBarValue = progressPercent;
                        Message.post( AssetManager.Messages.ProgressBarUpdated, progressPercent );
                    }
                }
            }
        }
    }
}