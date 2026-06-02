module Zen {

    /**
     * Enumeration of all the known asset types. Not all of these will have a corresponding asset loader
     */
    export enum AssetType {
        /** Animated Sprite (formerly MovieClip) (.json) */
        ANIMATED_SPRITE = "animatedSprite",

        /** Raw text (.txt) */
        TEXT = "text",

        /** A texture atlas (.txt or .atlas) */
        TEXT_ATLAS = "textAtlas",

        /** Javascript file (.js) */
        JAVASCRIPT = "javascript",

        /** A JSON file (.json) */
        JSON = "json",

        /** An asset collection, provided as a JSON file (.json) */
        ASSET_COLLECTION = "assetCollection",

        /** A raw texture (.jpg, .png or even .gif) */
        TEXTURE = "texture",

        /** A sprite sheet containing several asset sets (.json) */
        SPRITE_SHEET = "spriteSheet",

        /** A bitmap font, compatible with the renderer's bitmapped font definition (.xml) */
        BITMAP_FONT = "bitmapFont",

        /** A raw sound buffer (.mp3, .ogg, .wav, etc) */
        SOUND = "sound",

        /** A spine animation (.json) */
        SPINE_ANIMATION = "spineAnimation",

        /** A video (.mp4, .mov, etc) */
        VIDEO = "video",

        /** A placeholder asset, used only for dependency organization. Not a physical asset */
        PLACEHOLDER = "placeholder",

        /** 
         * An unused asset that doesn't actually contain any data. 
         * Used to force the browser to cache it, so it can be loaded later (such as images
         * in the simplified paytable)
         */
        UNUSED = "unused",

        // The following are virtual and do not have an associated asset loader

        /** A texture collection, created dynamically by spine assets and atlases loaded fron an asset collection */
        TEXTURE_COLLECTION = "textureCollection",
    }
}

/**
 * This is an arguable hack due to a disparity between "createjs" and "@types/createjs" projects, where
 * the variable definiton isn't exported in the latter. Without it, the library won't compile even though,
 * at runtime, that property exists.
 * 
 * This had to be introduced because, according to the CreateJS documentation, the enumerations inside
 * "AbstractLoader" will be going away with a future release; updating the library is already causing
 * deprecation warnings in the console that we cannot suppress.
 */
declare namespace createjs {
    export var LoadQueue: any;
    export const Types: any;
}