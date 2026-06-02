module Zen {

    /**
     * A tiling sprite is a fast way of rendering a tiling image
     */
    export class PixiTilingSprite extends BaseDisplayObject implements ITilingSprite {

        private _internalTexture: ITexture;
        private _internalTilingSprite: PIXI.extras.TilingSprite;

        /**
         * @param texture - The texture of the tiling sprite
         * @param width - The width of the tiling sprite
         * @param height - The height of the tiling sprite
         */
        public constructor( texture: ITexture, width: number, height: number ) {

            let pixiSprite = new PIXI.extras.TilingSprite( texture.internalData as PIXI.Texture, width, height );

            super( pixiSprite );

            this._internalTexture = texture;
            this._internalTilingSprite = pixiSprite;

            this.scaleMode = PIXI.SCALE_MODES.NEAREST; // set this to a nearest neightbor scale mode to reduce tile lines
        }

        /**
         * Destroys the tiling sprite object
         * This subclass is derived from DisplayObject and generates the PIXI.container object passed to constructor, so it
         * calls this.unloadInternalFilters(); before calling destroy on the PIXI.container object or calling super.destroy()
         */
        public destroy(): void {
            try {
                this.unloadInternalFilters();

                // _internalTilingSprite is made in constructor
                if ( this._internalTilingSprite !== undefined ) {
                    this._internalTilingSprite.destroy();
                    this._internalTilingSprite = undefined;
                }
                
                this._internalTexture = undefined;
                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "TilingSprite.destroy : " + e );
            }
        }

        /**
         * Sets the texture of the tiling sprite
         * @param texture - The texture of the tiling sprite
         */
        public set texture( texture: ITexture ) {

            let width = this.width;
            let height = this.height;

            if ( this._internalTilingSprite !== undefined ) {
                this._internalTilingSprite.destroy();
                this._internalTilingSprite = undefined;
            }

            let pixiSprite = new PIXI.extras.TilingSprite( texture.internalData as PIXI.Texture, width, height );
            this._internal = pixiSprite;

            this._internalTexture = texture;
            this._internalTilingSprite = pixiSprite;

            this.scaleMode = PIXI.SCALE_MODES.NEAREST;
        }

        /**
         * Returns the texture of the tiling sprite
         */
        public get texture(): ITexture {

            return this._internalTexture;
        }

        /**
         * Returns the position of the tile
         */
        public get tilePosition(): Zen.Vector2 {
            return new Zen.Vector2( this._internalTilingSprite.tilePosition.x, this._internalTilingSprite.tilePosition.y );
        }

        /**
         * Sets the position of the tile
         * @param value - The position the tile will be set to
         */
        public set tilePosition( value: Zen.Vector2 ) {
            this._internalTilingSprite.tilePosition.x = value.x;
            this._internalTilingSprite.tilePosition.y = value.y;
        }

        /**
         * Returns the scale of the tile
         */
        public get tileScale(): Zen.Vector2 {
            return new Zen.Vector2( this._internalTilingSprite.tileScale.x, this._internalTilingSprite.tileScale.y );
        }

        /**
         * Sets the scale of the tile
         * @param value - The scale the tile will be set to
         */
        public set tileScale( value: Zen.Vector2 ) {
            this._internalTilingSprite.tileScale.x = value.x;
            this._internalTilingSprite.tileScale.y = value.y;
        }

        //#endregion
        /**
         * Returns the width of the tiling sprite
         */
        public get width(): number {
            return this._internalTilingSprite.width;
        }

        /**
         * Sets the width of the tiling sprite
         * @param value - The width the tiling sprite will be set to
         */
        public set width( value: number ) {
            this._internalTilingSprite.width = value;
        }

        /**
         * Returns the height of the tiling sprite
         */
        public get height(): number {
            return this._internalTilingSprite.height;
        }

        /**
         * Sets the height of the tiling sprite
         * @param value - The height the tiling sprite will be set to
         */
        public set height( value: number ) {
            this._internalTilingSprite.height = value;
        }
        //#region IDisplayObject

        //#endregion

        /**
         * Returns the scale mode to apply when scaling the texture
         */
        public get scaleMode(): number {
            return ( this._internalTexture.internalData as PIXI.Texture ).baseTexture.scaleMode;
        }

        /**
         * Sets the scale mode to apply when scaling the texture
         * @param value - The scale mode to apply
         */
        public set scaleMode( value: number ) {
            ( this._internalTexture.internalData as PIXI.Texture ).baseTexture.scaleMode = value;
        }
    }
}