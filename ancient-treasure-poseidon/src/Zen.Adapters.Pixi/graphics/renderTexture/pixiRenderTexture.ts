/// <reference path="../texture/texture.ts" />

module Zen {

    /**
     * RenderTexture is a special type of dynamic texture that allows any Zen renderable object to be rendered to it.
     * Sprites and other texture based graphical objects can then use this special texture as a base texture to be used
     * when rendering themselves to a canvas or renderable surface (such as RenderTexture).
     * A RenderTexture records a snapshot of the item rendered to it until such time a new rendering to it replaces it.
     * By frequently rendering to the RenderTexture, any sprites using the RenderTexture as it's texture will animate
     * synchronously.
     */
    export class PixiRenderTexture extends PixiTexture implements IRenderTexture {

        /**
         * The renderer that this RenderTexture will use to render items to the texture it maintains.
         * (Usually the game or ui canvasRenderer)
         */
        public renderer: IRenderer;

        public constructor( width: number, height: number, renderer?: IRenderer ) {
            super();
            if ( !renderer ) {
                this.renderer = RenderManager.getRenderer();
            } else {
                this.renderer = renderer;
            }

            // Set up the texture.
            let tx = PIXI.RenderTexture.create( width, height );
            this.internalData = tx;
        }

        // NOTE: This object class appears to be recycled and persistent, so no destroy is needed.

        /**
         * Called from the adapter renderer object to ensure that the renderer for rendering this texture is 
         * set properly to a valid renderer.  It will use the RenderManager's worldRenderer if a renderer has not
         * been set prior to initialization.
         */
        public initialize(): void {
            if ( !Utilities.exists( this.renderer ) ) {
                this.renderer = RenderManager.getRenderer();
            }
        }

        /**
         * Renders the displayObject to the RenderTexture.  If the RenderTexture is used as a base texture for a sprite
         * the changes will be visible on the sprite object when it is rendered to the screen.
         * @param gameObject - a Zen displayable object such as a SpriteComponent in a gameobject
         */
        public render( gameObject: Zen.IGameObject ): void {
            let renderer = this.renderer.internalRenderer as PIXI.WebGLRenderer | PIXI.CanvasRenderer;
            renderer.render( gameObject.container.internalData as PIXI.DisplayObject, this.internalData as PIXI.RenderTexture, true );
        }
    }
}