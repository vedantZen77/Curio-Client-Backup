/// <reference path="../core/IAdapterObject.ts" />
/// <reference path="ITexture.ts" />
module Zen {

    /**
     * Spritesheet component interface.
     */
    export interface ISpriteSheet extends IAdapterObject {

        /** 
         * The name of the graphical asset used for the sprite sheet 
         */
        assetName: string;

        /**
         * An array of frame Ids (strings) that name each individual sprite on the sprite sheet.
         */
        frameIds: string[];

        /**
         * Returns an ITexture corresponding to the frameId defined within a sprite sheet.
         * @param frameId string the id of the sprite texture
         */
        getFrame( frameId: string ): ITexture;
    }
}