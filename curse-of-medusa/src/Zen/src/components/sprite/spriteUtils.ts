module Zen {

    /**
     * Indicates the method of sprite loading used.
     */
    export enum SpriteAssetLoadMode {

        /**
         * The sprite is loaded from an asset in the Asset Manager (either a sprite sheet or a raw image).
         */
        ASSET = "asset",

        /**
         * Sprite component from a texture atlas
         */
        ATLAS = "atlas",

        /**
         * Sprite component creation from an existing Zen.Sprite
         */
        SPRITE = "sprite",

        /**
         * Sprite component from a Texture or RenderTexture
         */
        TEXTURE = "texture"
    }

    /**
     * A collection of sprite utilities.
     */
    export class SpriteUtils {

        /**
         * Returns the string representation of the provided load mode.
         * @param loadMode The load mode to retrieve the string representation of.
         * @returns The string representation of the provided load mode.
         */
        public static loadModeToString( loadMode: SpriteAssetLoadMode ): string {
            switch ( loadMode ) {
                default:
                case SpriteAssetLoadMode.ASSET:
                    return "asset";
                case SpriteAssetLoadMode.ATLAS:
                    return "atlas";
                case SpriteAssetLoadMode.SPRITE:
                    return "sprite";
                case SpriteAssetLoadMode.TEXTURE:
                    return "texture";
            }
        }

        /**
         * Returns a sprite load mode from the given string.
         * @param loadModeString The string representation of the load mode to parse.
         * @returns The sprite load mode.
         */
        public static stringToLoadMode( loadModeString: string ): SpriteAssetLoadMode {
            switch ( loadModeString.toLowerCase() ) {
                default:
                case "asset":
                    return SpriteAssetLoadMode.ASSET;
                case "atlas":
                    return SpriteAssetLoadMode.ATLAS;
                case "sprite":
                    return SpriteAssetLoadMode.SPRITE;
                case "texture":
                    return SpriteAssetLoadMode.TEXTURE;
            }
        }

        /**
         * Supplied with a human readable string representing a supported wrap
         * mode, this function will return the low level numerical value used by the
         * sprite adapter object for setting wrap modes.
         * @param wrapMode string version of wrap mode
         */
        public static stringToWrapMode( wrapMode: string ): Zen.WrapModes {
            if ( !wrapMode ) {
                return undefined;
            }

            let wMode: string = wrapMode.toUpperCase();

            switch ( wMode ) {
                case Zen.WrapModesStr.CLAMP:
                    return Zen.WrapModes.CLAMP;
                case Zen.WrapModesStr.REPEAT:
                    return Zen.WrapModes.REPEAT;
                case Zen.WrapModesStr.MIRRORED_REPEAT:
                    return Zen.WrapModes.MIRRORED_REPEAT;
            }

            // CLAMP ( 0 ) is the default and fallback for wrap modes.
            return Zen.WrapModes.CLAMP;
        }

        /**
         * Supplied with a number representing a supported wrap
         * mode, this function will return the human readable string value used
         * by the sprite component config for setting wrap modes.
         * @param wrapMode number version of wrap mode
         */
        public static wrapModeToString( wrapMode: Zen.WrapModes ): string {
            switch ( wrapMode ) {
                case Zen.WrapModes.CLAMP:
                    return Zen.WrapModesStr.CLAMP;
                case Zen.WrapModes.REPEAT:
                    return Zen.WrapModesStr.REPEAT;
                case Zen.WrapModes.MIRRORED_REPEAT:
                    return Zen.WrapModesStr.MIRRORED_REPEAT;
            }

            // CLAMP ( 0 ) is the default and fallback for wrap modes.
            return Zen.WrapModesStr.CLAMP;
        }

    }
}