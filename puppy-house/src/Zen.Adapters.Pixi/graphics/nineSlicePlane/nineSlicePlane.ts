module Zen {

    /**
     * Represents a nine slice plane which gets drawn on the screen.
     */
    export class PixiNineSlicePlane extends BaseDisplayObject implements INineSlicePlane {

        private _internalTexture: ITexture;
        private _internalNineSlicePlane: PIXI.mesh.NineSlicePlane;

        /**
         * Creates a new NineSlicePlane object.
         * @param texture Texture to be used for this NineSlicePlane.
         */
        public constructor( texture: ITexture, left: number, top: number, right: number, bottom: number ) {
            let pixiNineSlicePlane = new PIXI.mesh.NineSlicePlane( texture.internalData as PIXI.Texture, left, top, right, bottom );

            super( pixiNineSlicePlane );

            this._internalTexture = texture;
            this._internalNineSlicePlane = pixiNineSlicePlane;

            // Nine-slice planes need to apply special handling to properly recover from a lost context
            const renderer: any = RenderManager.getRenderer();
            if ( renderer instanceof PixiRenderer ) {
                renderer.subscribeToContextChanged( this, this.onContextChanged.bind( this ) );
            }
        }

        /**
         * Destroys the nine slice plane object
         * This subclass is derived from DisplayObject and generates the PIXI.container object passed to constructor, so it
         * calls this.unloadInternalFilters(); before calling destroy on the PIXI.container object or calling super.destroy()
         */
        public destroy(): void {
            try {
                const renderer: any = RenderManager.getRenderer();
                if ( renderer instanceof PixiRenderer ) {
                    renderer.unsubscribeFromContextChanged( this );
                }

                this.unloadInternalFilters();

                // _internalNineSlicePlane is made in constructor
                if ( this._internalNineSlicePlane !== undefined ) {
                    this._internalNineSlicePlane.destroy( this.autoDestroyTextures );
                    this._internalNineSlicePlane = undefined;
                }

                this._internalTexture = undefined;
                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "NineSlicePlane.destroy : " + e );
            }
        }

        /**
         *  Returns the texture used for the nine slice plane.
         */
        public get texture(): ITexture {
            return this._internalTexture;
        }

        /**
         *  Sets the texture for the nine slice plane.
         *  @param texture - Texture to be used for the nine slice plane.
         */
        public set texture( texture: ITexture ) {
            this._internalTexture = texture;
            this._internalNineSlicePlane.texture = this._internalTexture.internalData as PIXI.Texture;
        }

        /**
         * Returns the size of the left vertical bar (A)
         */
        public get left(): number {
            return this._internalNineSlicePlane.leftWidth;
        }

        /**
         * Sets the size of the left vertical bar (A)
         */
        public set left( value: number ) {
            this._internalNineSlicePlane.leftWidth = value;
        }

        /**
         * Returns the size of the top horizontal bar (C)
         */
        public get top(): number {
            return this._internalNineSlicePlane.topHeight;
        }

        /**
         * Sets tize of the top horizontal bar (C)
         */
        public set top( value: number ) {
            this._internalNineSlicePlane.topHeight = value;
        }

        /**
         * Returns the size of the right vertical bar (B)
         */
        public get right(): number {
            return this._internalNineSlicePlane.rightWidth;
        }

        /**
         * Sets tize of the right vertical bar (B)
         */
        public set right( value: number ) {
            this._internalNineSlicePlane.rightWidth = value;
        }

        /**
         * Returns the size of the bottom horizontal bar (D)
         */
        public get bottom(): number {
            return this._internalNineSlicePlane.bottomHeight;
        }

        /**
         * Sets the size of the bottom horizontal bar (D)
         */
        public set bottom( value: number ) {
            this._internalNineSlicePlane.bottomHeight = value;
        }

        /**
         * Removes this nine slice planes's texture from the texture cache.
         * @param id The identifier of the nine slice plane whose texture is to be removed from the cache.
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

        /**
         * Special, Pixi-specific handling to propertly recover from a context restore.  This method is tightly coupled
         * to the Pixi internals, but there is no reasonable way around that.  Nine-slice plane internals do not recover
         * properly due to internal caching.
         * @param renderer The PixiRenderer instance which encountered a context change.
         */
        private onContextChanged( renderer: PixiRenderer ): void {
            const uid = renderer.uniqueId;
            if ( !isNaN( uid ) ) {

                // This relies on the any type of _internal since _glDatas is not exposed
                // This is a total hack to work around a Pixi v4 bug and release caching of the previous context
                delete this._internal._glDatas[uid];
            }
        }
    }
}