/// <reference path="baseAssetLoader.ts" />

module Zen {

    /**
     * Duplicate of definitions in Asset Processor. Not exported and local only to this class.
     */
    /* tslint:disable */
    enum CollectionSection {
        JSON = "json",
        IMAGE = "image",
        FONT_IMAGE = "fontImage",
        SPRITE_SHEET = "spriteSheet",
        SPRITE_TEXTURE = "spriteTexture",
        SPINE_ATLAS = "spineAtlas",
        SPINE_SEQUENCE = "spineSequence",
        FONT = "bitmapFont",
    }
    /* tslint:enable */

    /**
     * Information on any asset that is part of a collection that does not have all dependencies loaded yet
     * It wil be stored and processed once dependencies are all cleared
     */
    interface IDeferredProcessAsset {

        /**
         * The type of the asset to be processed
         */
        assetType: string;

        /**
         * The name to be used for the asset
         */
        assetName: string;

        /**
         * The raw data of the asset
         */
        assetData: any;

        /**
         * The list of asset dependencies that this asset is waiting upon before being processed
         */
        assetsPendingLoad: string[];
    }

    /**
     * Information on any asset collections that cannot immediately be marked as done.
     */
    interface ICollectionPendingProcessing {

        /**
         * The collection asset
         */
        collectionAsset: Asset;

        /**
         * The list of assets that are pending processing.  Once this list is emptied, the collection asset is marked complete
         */
        assetsPendingProcessing: string[];
    }

    /**
     * Asset loader for asset collections, as built by the post process (.json)
     */
    export class AssetCollectionAssetLoader extends BaseAssetLoader {

        /**
         * The list of assets that were part of a collection but could not immediately be processed.
         * They will be processed once all of it's dependencies have been cleared
         */
        private static _deferredProcessAssets: IDeferredProcessAsset[] = [];

        /**
         * The list of asset collections that cannot be marked complete immediately.
         * Stored so they can be set complete once all assets have been processed
         */
        private static _collectionsPendingProcessing: ICollectionPendingProcessing[] = [];

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.ASSET_COLLECTION;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "AssetCollectionAssetLoader";

        public constructor() {
            super();

            MessagePublisher.subscribe( AssetManager.Messages.AssetLoaded, AssetCollectionAssetLoader.onAssetLoadedMessage );
        }

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let queue = new createjs.LoadQueue();
            queue.on( "fileload", this.onLoadComplete, this );
            queue.loadFile( { id: asset.assetId, asset, src: actualUrl, type: createjs.Types.JSON } );
            queue.load();

            return true;
        }

        /**
         * Process the asset collection
         * @param collectionAsset The asset that contains the raw JSON data
         * @returns TRUE if all the assets were processed successfully.  FALSE if there are still some awaiting processing
         */
        public processAssetCollection( collectionAsset: Asset ): boolean {
            let assetData: any = collectionAsset.assetData;

            // save off a list of any assets that cannot be processed at this time
            let assetsPendingProcessing: string[] = [];

            for ( let groupKey in assetData ) {
                if ( groupKey.indexOf( "_" ) === 0 ) {
                    continue;
                }

                let assetGroup = assetData[groupKey];
                for ( let key in assetGroup ) {

                    if ( key.indexOf( "_" ) === 0 ) {
                        continue;
                    }

                    if ( !AssetCollectionAssetLoader.processAsset( groupKey, key, assetGroup[key] ) ) {
                        assetsPendingProcessing.push( key );
                    }
                }
            }

            // Clear from memory, but mark the asset as loaded or awaiting processing for dependency's sake.
            // Make it "null" instead of "undefined" to distinguish if it was ever loaded and processed, just in case
            collectionAsset.assetData = null;

            if ( assetsPendingProcessing.length > 0 ) {
                AssetCollectionAssetLoader._collectionsPendingProcessing.push( { collectionAsset, assetsPendingProcessing } );
                collectionAsset.state = AssetState.AWAITING_DEFERRED_PROCESSING;
                return false;
            } else {
                AssetManager.setAssetAsLoaded( collectionAsset );
                return true;
            }
        }

        /* DEBUG_START */
        /**
         * Debug utility method, meant to be invoked from the console directly, (or from AssetManager method of the same name)
         * which will print out any assets that have been added to the deferred process list, and what assets
         * they are waiting for.  Meant to help debug when asset dependencies are not set up correctly
         */
        public static debugPrintPendingAssets(): void {

            Zen.Diagnostics.info( "collection assets that are in the deferred list, and the asset they are waiting for..." );

            const deferredSet = AssetCollectionAssetLoader._deferredProcessAssets;

            // print out a map, with only the relevant info
            Zen.Diagnostics.info( deferredSet.map( ( asset ) => ( { name: asset.assetName, dependencies: JSON.stringify( asset.assetsPendingLoad ) } ) ) );
        }
        /* DEBUG_END */

        private onLoadComplete( data: any ): void {
            let asset: Asset = data.item.asset;

            asset.assetData = data.result;

            if ( data.result instanceof SyntaxError ) {
                zenDiagnostics.error( "AssetManager::onAssetCollectionComplete : Error parsing JSON file '" + asset.assetId + "'\n" + String( data.result ) );
                return;
            }

            /* DEBUG_START */
            if ( Zen.Utilities.exists( asset.debugDelayProcessingMessageCode ) ) {
                const subId = MessagePublisher.subscribe( asset.debugDelayProcessingMessageCode, () => {
                    this.processAssetCollection( asset );
                    MessagePublisher.unsubscribe( subId );
                } );

                return;
            }
            /* DEBUG_END */

            this.processAssetCollection( asset );
        }

        private static processAsset( assetType: string, assetName: string, assetData: any ): boolean {

            let newAsset: Asset;
            let processed = true;

            switch ( assetType ) {
                case CollectionSection.SPRITE_SHEET: {
                    let frameList: string[] = RenderManager.getRenderer().addSpriteSheet( assetName, assetData );

                    newAsset = new Asset( undefined, assetName, AssetType.SPRITE_SHEET );
                    newAsset.assetData = assetData;

                    // Generate the individual textures based on the frames in the sprite sheet
                    for ( let frameId of frameList ) {

                        let textureAsset = new Asset( undefined, frameId, AssetType.TEXTURE );
                        textureAsset.assetData = RenderManager.getRenderer().textureFromFrame( frameId );
                        textureAsset.destroy = this.destroyTextureAsset.bind( this );
                        textureAsset.state = AssetState.COMPLETED;
                        AssetManager.addAsset( textureAsset );

                        AssetManager.addTextureName( frameId );
                    }
                    break;
                }
                case CollectionSection.IMAGE:
                case CollectionSection.FONT_IMAGE:
                case CollectionSection.SPRITE_TEXTURE: {
                    newAsset = new Asset( undefined, assetName, AssetType.TEXTURE );
                    newAsset.assetData = RenderManager.getRenderer().textureFromImageData( assetData, assetName );
                    newAsset.destroy = this.destroyTextureAsset.bind( this );
                    AssetManager.addTextureName( assetName );
                    break;
                }
                case CollectionSection.JSON: {
                    newAsset = new Asset( undefined, assetName, AssetType.JSON );
                    newAsset.assetData = assetData;
                    Zen.ObjectUtilities.replaceComplexStrings( newAsset.assetData );
                    break;
                }
                case CollectionSection.FONT: {
                    newAsset = RenderManager.getRenderer().loadBitmapFont( assetName, assetData );
                    break;
                }
                case CollectionSection.SPINE_ATLAS:
                    newAsset = this.loadSpineAtlas( assetName, assetData );
                    break;
                case CollectionSection.SPINE_SEQUENCE:
                    let atlasList: string[] = assetData.atlasList;

                    // for spine sequences, the required assets are potential pendingAssetDependencies.
                    // create aa list of those that have not been loaded yet
                    let assetsPendingLoad: string[] = [];
                    for ( let atlas of atlasList ) {
                        if ( !AssetManager.isAssetLoaded( atlas ) ) {
                            assetsPendingLoad.push( atlas );
                        }
                    }

                    // if there are pending atlases, save off the asset to be processed later
                    if ( assetsPendingLoad.length > 0 ) {
                        Zen.Diagnostics.info( `${assetName} getting added to deferred processing list, waiting on ${assetsPendingLoad}` );

                        AssetCollectionAssetLoader._deferredProcessAssets.push(
                            { assetType, assetName, assetData, assetsPendingLoad } );
                        processed = false;
                    } else {
                        newAsset = RenderManager.getRenderer().loadSpineSequence( assetName, assetData );
                    }
                    break;
            }

            if ( newAsset !== undefined ) {
                newAsset.state = AssetState.COMPLETED;
                AssetManager.addAsset( newAsset );
            }

            return processed;
        }

        private static loadSpineAtlas( key: string, assetData: any ): Zen.Asset {
            let asset = new Zen.Asset( undefined, key, AssetType.TEXTURE_COLLECTION );
            asset.assetData = {};

            for ( let txName of Object.keys( assetData ) ) {
                let atlasData = assetData[txName];

                let baseTex = RenderManager.getRenderer().textureFromImageData( atlasData.meta.image, txName );
                asset.assetData[txName] = baseTex;

                for ( let frameName of Object.keys( atlasData.frames ) ) {
                    let frameKey = txName + ":" + frameName;

                    let rotated: boolean = ( atlasData.frames[frameName].rotated === true );

                    let frameRect: number[];

                    if ( rotated ) {
                        frameRect = [
                            atlasData.frames[frameName].frame.x,
                            atlasData.frames[frameName].frame.y,
                            atlasData.frames[frameName].frame.h,
                            atlasData.frames[frameName].frame.w
                        ];
                    } else {
                        frameRect = [
                            atlasData.frames[frameName].frame.x,
                            atlasData.frames[frameName].frame.y,
                            atlasData.frames[frameName].frame.w,
                            atlasData.frames[frameName].frame.h
                        ];
                    }

                    let originRect = [
                        0,
                        0,
                        atlasData.frames[frameName].sourceSize.w,
                        atlasData.frames[frameName].sourceSize.h
                    ];

                    let trimRect: number[];
                    if ( atlasData.frames[frameName].trimmed === true ) {
                        trimRect = [
                            atlasData.frames[frameName].spriteSourceSize.x,
                            atlasData.frames[frameName].spriteSourceSize.y,
                            atlasData.frames[frameName].frame.w,
                            atlasData.frames[frameName].frame.h
                        ];
                    }

                    asset.assetData[frameName] = RenderManager.getRenderer().textureFromImageElementExtended(
                        baseTex,
                        frameKey,
                        frameRect,
                        originRect,
                        trimRect,
                        rotated
                    );
                }
            }
            return asset;
        }

        private static destroyTextureAsset( asset: Asset ): void {
            RenderManager.getRenderer().destroyTextureAsset( asset );
        }

        /**
         * Message when an asset is loaded.  Check the pending lists to see if this clears any dependencies
         * @param message
         */
        private static onAssetLoadedMessage( message: IMessage ): boolean {

            let loadedAsset = message.parcel as Zen.Asset;

            // clears the loaded asset as a dependency of any assets in the "assets pending processing" list
            // if all dependencies are cleared (the list is emptied), the asset is free to be processed
            AssetCollectionAssetLoader.clearDependency(
                AssetCollectionAssetLoader._deferredProcessAssets,
                "assetsPendingLoad",
                loadedAsset.assetId,
                ( asset ) => {
                    AssetCollectionAssetLoader.processAsset(
                        asset.assetType, asset.assetName, asset.assetData );
                }
            );

            // clears any processed assets from the "collections that have assets pending processing" list.
            // if all assets have been processed (the list is emptied), the asset collection can be marked as loaded
            AssetCollectionAssetLoader.clearDependency(
                AssetCollectionAssetLoader._collectionsPendingProcessing,
                "assetsPendingProcessing",
                loadedAsset.assetId,
                ( collection ) => {
                    AssetManager.setAssetAsLoaded( collection.collectionAsset );
                }
            );

            return true;
        }

        /**
         * Iterates over a list and removes the dependency from the specified field.  If the field has been cleared,
         * calls the callback
         */
        private static clearDependency( list: any[], field: string, dependency: string, onFieldCleared: ( item: any ) => void ) {
            for ( let i = 0; i < list.length; ++i ) {
                let item = list[i];

                // check if the dependency is included in the field being checked, and if so, remove it
                const index = item[field].indexOf( dependency );
                if ( index >= 0 ) {
                    item[field].splice( index, 1 );
                }

                // if the field is now empty, all dependencies have been removed
                if ( item[field].length === 0 ) {

                    // remove the item from the list
                    list.splice( i, 1 );

                    // call the callback
                    onFieldCleared( item );
                }
            }
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.AssetCollectionAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.AssetCollectionAssetLoader(), ".collection.json" );