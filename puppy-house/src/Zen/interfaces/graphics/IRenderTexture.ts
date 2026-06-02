/// <reference path="../graphics/ITexture.ts" />
module Zen {

    /**
     * Texture interface to a texture that can be rendered to.
     */
    export interface IRenderTexture extends ITexture {

        /**
         * Renders the provided game object to the this texture object.
         * @param gameObject IGameOBject
         */
        render( gameObject: Zen.IGameObject ): void;

        /**
         * Called during the renderer initialization for renderTextures associated with
         * the renderer being initialized.
         */
        initialize(): void;
    }
}