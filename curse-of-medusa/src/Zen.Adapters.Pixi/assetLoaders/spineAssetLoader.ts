module Zen {

    /**
     * Local enumeration of the different possible atlas types
     */
    enum AtlasType {

        /**
         * Atlas is the traditional ".atlas" text format
         */
        TEXT = "text",

        /**
         * Atlas is a texture atlas that was converted through an asset collection
         */
        SPINE = "spine",
    }

    /**
     * Asset loader for spine sequences (.json)
     */
    export class PixiSpineAssetLoader extends BaseAssetLoader {

        /**
         * The asset type for which this loader registers
         */
        public readonly assetType: AssetType = AssetType.SPINE_ANIMATION;

        /**
         * The unique ID of this loader. Generally matches the classname.
         */
        public readonly loaderId: string = "SpineAssetLoader";

        /**
         * Request a given asset using this loader
         * @param asset The asset to request from the server
         * @returns TRUE if the load was initiated and the request was handled
         */
        public request( asset: Asset, actualUrl: string ): boolean {
            let loader = new PIXI.loaders.Loader();

            let atlasList: string[] = ( ( asset.args !== undefined ) ? ( asset.args.atlasList as string[] ) : undefined );

            // we use the spine standard '.atlas' extension for atlases so as not to confuse other .txt files we may need when using
            // 3D formats that could rely on similarly named .txt files in the future.
            // When a game is packaged for release we must notify the testing team that (as per the docs they've sent M.R.L. 
            // The '.atlas' file extension must map to a  mime-type of "text/plain" (a text format) or 
            // "application/octet-stream"( will be treated as binary ).
            // To do it at the web application level add to web.config file under <system.webServer> the line:
            //   <mimeMap fileExtension=".atlas" mimeType = "text/plain" />

            let atlasPrefix = ( ( asset.args !== undefined ) && ( asset.args.atlasPrefix !== undefined ) ) ? asset.args.atlasPrefix : ".atlas";

            let loaderOptions: any = { metadata: { spineAtlasSuffix: atlasPrefix } };

            if ( atlasList !== undefined ) {
                let atlasType = asset.args.atlasType;

                if ( atlasType === AtlasType.SPINE ) {
                    let atlas = new PIXI.spine.core.TextureAtlas();
                    for ( let assetId of atlasList ) {
                        let atlasAsset = AssetManager.getAsset( assetId );
                        if (
                            ( atlasAsset !== undefined ) &&
                            ( atlasAsset.assetType === AssetType.TEXTURE_COLLECTION ) &&
                            atlasAsset.assetData
                        ) {
                            for ( let key of Object.keys( atlasAsset.assetData ) ) {
                                atlas.addTexture( key, atlasAsset.assetData[key].internalData as PIXI.Texture );
                            }
                        } else {
                            zenDiagnostics.error( "Missing Spine texture collection : " + asset.assetId + "/" + assetId );
                        }
                    }
                    loaderOptions.metadata.spineAtlas = atlas;
                } else if ( atlasType === AtlasType.TEXT ) {
                    let atlasText: string = "";
                    for ( let assetId of atlasList ) {
                        let atlasAsset = AssetManager.getAsset( assetId );
                        if (
                            ( atlasAsset !== undefined ) &&
                            ( atlasAsset.assetType === AssetType.TEXT_ATLAS ) &&
                            atlasAsset.assetData
                        ) {
                            if ( atlasText !== "" ) {
                                atlasText += "\n\n";
                            }
                            atlasText += String( atlasAsset.assetData );
                        } else {
                            zenDiagnostics.error( "Missing Spine text atlas : " + asset.assetId + "/" + assetId );
                        }
                    }
                    if ( atlasText !== "" ) {
                        loaderOptions.metadata.atlasText = atlasText;
                    }
                } else {
                    zenDiagnostics.error( "Undefined atlas list type : " + asset.assetId );
                }
            }

            loader
                .add( actualUrl, loaderOptions )
                .load( ( cbLoader, resources ) => {
                    asset.assetData = resources[actualUrl].spineData;
                    AssetManager.setAssetAsLoaded( asset );
                } );

            return true;
        }
    }
}

Zen.AssetManager.registerAssetLoader( new Zen.PixiSpineAssetLoader() );
Zen.AssetManager.registerExtensionLoader( new Zen.PixiSpineAssetLoader(), ".spine.json" );