/// <reference path="IDisplayObject.ts" />
/// <reference path="ITexture.ts" />
module Zen {

    /**
     * Sprite interface.
     */
    export interface ISprite extends IDisplayObject, IAdapterObject {

        /**
         * Texture that represents the sprites pixels.
         */
        texture: ITexture;
    }
}