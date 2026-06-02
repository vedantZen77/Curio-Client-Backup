/// <reference path="../core/IAdapterObject.ts" />
module Zen {

    /**
     * Texture interface.
     */
    export interface ITexture extends IAdapterObject {

        /**
         * Gets/Sets the width of a texture
         */
        width: number;

        /**
         * Gets/Sets the height of a texture
         */
        height: number;

        /**
         * Gets/Sets the underlying base texture wrapMode
         */
        wrapMode: Zen.WrapModes;

        /**
         * The wrap mode in the S direction.
         */
        wrapModeS: WrapModes;

        /**
         * The wrap mode in the T direction.
         */
        wrapModeT: WrapModes;

        /**
         * Stores the actual width of the source of this texture
         */
        readonly realWidth: number;

        /**
         * Stores the actual height of the source of this texture
         */
        readonly realHeight: number;

        /**
         * Is true if the texture is currently loading otehrwise false
         */
        readonly isLoading: boolean;

        /**
         * Will be true if the texture has completed its loading operation.
         * Couple this with isLoading to determine if a texture has not begun 
         * to load. 
         * Example: !(isLoading && hasLoaded) // will be true
         */
        readonly hasLoaded: boolean;

        /**
         * Update loop for texture called once per animation frame
         */
        update(): void;

        /**
         * Returns an HTML image of the texture as HTMLImageElement if it exists 
         * otherwise returns undefined.
         * @returns HTMLImageElement
         */
        getHtmlImage(): HTMLImageElement;

        /**
         * Sets both wrap modes.
         * @param wrapModeS The wrap mode to be set in the S direction.
         * @param wrapModeT The wrap mode to be set in the S direction.
         */
        setWrapModes( wrapModeS: WrapModes, wrapModeT: WrapModes ): void;
    }
}
