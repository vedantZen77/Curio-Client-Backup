/// <reference path="spriteSecondaryAssetConfig.ts" />

module Zen {

    /**
     * Represents the configuration for a sprite component.
     */
    export class SpriteComponentConfig extends BaseComponentConfig {

        /**
         * The name of the asset to be loaded. Required.
         */
        public assetName: string;

        /**
         * The secondary asset used by this configuration.
         */
        public secondaryAsset: SpriteSecondaryAssetConfig;

        /**
         * The load mode of the asset. Defaults to "SpriteAssetLoadMode.ASSET" if undefined.
         */
        public assetLoadMode: SpriteAssetLoadMode;

        /**
         * (Optional): Required if using SpriteAssetLoadMode.ATLAS as the assetLoadMode, need to specify the
         * name of the key to use for the texture, otherwise ignored
         */
        public atlasKey: string;

        /**
         *  boolean value indicating whether asset information should be used in internal sprite creation (default = false)
         */
        public ignoreAssetLoad: boolean = false;

        /**
         * The WRAP_MODE of the underlying texture in the S direction.
         * Can be "CLAMP", "REPEAT", or "MIRRORED_REPEAT" or lowercase versions of the same.
         * wrapMode affects the default wrapping mode of future operations. It can be re-
         * assigned to either CLAMP or REPEAT, depending upon suitability. If the  texture is
         * non power of two then CLAMP will be used regardless as WebGL can only use REPEAT
         * if the texture is po2.  In ordinary sprites you should leave this to its default
         * setting.  For displacement filters this should be set to "REPEAT" or "MIRRORED_REPEAT"
         * so that the filter tiles across the entire image.
         *
         * Default: undefined
         */
        public wrapModeS: WrapModes;

        /**
         * The WRAP_MODE of the underlying texture in the T direction.
         * Can be "CLAMP", "REPEAT", or "MIRRORED_REPEAT" or lowercase versions of the same.
         * wrapMode affects the default wrapping mode of future operations. It can be re-
         * assigned to either CLAMP or REPEAT, depending upon suitability. If the  texture is
         * non power of two then CLAMP will be used regardless as WebGL can only use REPEAT
         * if the texture is po2.  In ordinary sprites you should leave this to its default
         * setting.  For displacement filters this should be set to "REPEAT" or "MIRRORED_REPEAT"
         * so that the filter tiles across the entire image.
         *
         * Default: undefined
         */
        public wrapModeT: WrapModes;

        /**
         * Creates configuration from the values provided.
         * @param name The name of the component.
         * @param assetName The name of the asset, texture or sprite.
         * @param assetLoadMode The load mode of the asset.
         * @param ignoreAssetLoad true if you wish the sprite to not auto-load an asset as its texture
         *                        (used in conjunction with Sprite.createFromSprite and Sprite.createFromTexture)
         * @param wrapModeS (optional) The name of the WRAP_MODE the underlying bsae texture in the S direction.
         *                 should be set to: "CLAMP", "REPEAT", "MIRRORED_REPEAT" or undefined.
         * @param wrapModeT (optional) The name of the WRAP_MODE the underlying bsae texture in the T direction.
         *                 should be set to: "CLAMP", "REPEAT", "MIRRORED_REPEAT" or undefined.
         */
        public static fromFields( name: string, assetName: string, assetLoadMode: string,
            ignoreAssetLoad: boolean = false, wrapModeS?: string, wrapModeT?: string ): SpriteComponentConfig {
            let config = new SpriteComponentConfig();
            config.assetName = assetName;
            config.name = name;
            config.assetLoadMode = SpriteUtils.stringToLoadMode( assetLoadMode );
            config.ignoreAssetLoad = ignoreAssetLoad;
            config.wrapModeS = SpriteUtils.stringToWrapMode( wrapModeS );
            config.wrapModeT = SpriteUtils.stringToWrapMode( wrapModeT );
            return config;
        }

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            if ( !Utilities.exists( jsonConfiguration.assetName ) ) {
                throw new Error( "SpriteComponentConfig requires assetName to be present." );
            } else {
                this.assetName = jsonConfiguration.assetName as string;
            }

            if ( Utilities.exists( jsonConfiguration.secondaryAsset ) ) {
                this.secondaryAsset = new SpriteSecondaryAssetConfig();
                this.secondaryAsset.populateFromJson( jsonConfiguration.secondaryAsset );
            }

            if ( jsonConfiguration.assetLoadMode === undefined ) {

                // Default as ASSET if not provided.
                this.assetLoadMode = SpriteAssetLoadMode.ASSET;
            } else {
                this.assetLoadMode = SpriteUtils.stringToLoadMode( jsonConfiguration.assetLoadMode );
            }

            if ( Utilities.exists( jsonConfiguration.atlasKey ) ) {
                this.atlasKey = jsonConfiguration.atlasKey;
            }

            // Legacy support.
            if ( jsonConfiguration.wrapMode ) {
                this.wrapModeS = SpriteUtils.stringToWrapMode( jsonConfiguration.wrapMode.toUpperCase() );
                this.wrapModeT = SpriteUtils.stringToWrapMode( jsonConfiguration.wrapMode.toUpperCase() );
            }

            if ( jsonConfiguration.wrapModeS ) {
                this.wrapModeS = SpriteUtils.stringToWrapMode( jsonConfiguration.wrapModeS.toUpperCase() );
            }

            if ( jsonConfiguration.wrapModeT ) {
                this.wrapModeT = SpriteUtils.stringToWrapMode( jsonConfiguration.wrapModeT.toUpperCase() );
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( SpriteComponentConfig, SpriteComponent, "sprite" ) );
}