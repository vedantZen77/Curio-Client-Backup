module Zen {

    /**
     * Represents a 2D sprite which gets drawn on the screen.
     */
    export class PixiSprite extends BaseDisplayObject implements ISprite {
        private _internalTexture: ITexture;
        private _internalSprite: PIXI.Sprite;

        /**
         * Creates a new sprite object.
         * @param texture Texture to be used for this sprite.
         */
        public constructor( texture: ITexture ) {
            let pixiSprite = new PIXI.Sprite( texture.internalData as PIXI.Texture );

            super( pixiSprite );

            this._internalTexture = texture;
            this._internalSprite = pixiSprite;
        }

        /**
         * Destroys the sprite object
         * This subclass is derived from DisplayObject and generates the PIXI.container object passed to constructor, so it
         * calls this.unloadInternalFilters(); before calling destroy on the PIXI.container object or calling super.destroy()
         */
        public destroy(): void {
            this.unloadInternalFilters();
            
            // _internalSprite is made in constructor
            if ( this._internalSprite !== undefined ) {
                this._internalSprite.destroy( this.autoDestroyTextures );
                this._internalSprite = undefined;
            }
            
            this._internalTexture = undefined;
            super.destroy();
        }

        /**
         * Sets the wrap mode of the underlying texture used for this sprite.
         * @param wrapMode Zen.WrapModes number
         */
        public setWrapMode( wrapMode: Zen.WrapModes ): void {
            this.internalData.texture.baseTexture.wrapMode = wrapMode;
        }

        /**
         *  Returns the texture used for the sprite
         */
        public get texture(): ITexture {
            return this._internalTexture;
        }

        /**
         *  Sets the texture for the sprite
         *  @param texture - Texture to be used for the sprite
         */
        public set texture( texture: ITexture ) {
            this._internalTexture = texture;
            this._internalSprite.texture = this._internalTexture.internalData as PIXI.Texture;
        }

        /**
         * Removes this sprite's texture from the texture cache.
         * @param id The identifier of the sprite whose texture is to be removed from the cache.
         */
        public static removeSpriteFromCache( id: string ): void {
            if ( id !== undefined ) {
                try {
                    let tex = PIXI.Texture.removeFromCache( id );
                    if ( tex ) {
                        tex.destroy( true );
                    }
                } catch ( e ) {
                    zenDiagnostics.warn( "Error removing texture from cache. ID: " + id );
                }
            }
        }
    }
}