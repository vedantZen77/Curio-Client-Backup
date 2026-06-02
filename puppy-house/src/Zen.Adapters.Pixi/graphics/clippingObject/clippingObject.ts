module Zen {

    /**
     * Represents an area which is used to clip rendering to the screen.
     */
    export class PixiClippingObject extends BaseDisplayObject implements IClippingObject {

        private _internalMask: PIXI.Graphics;
        private _mask: IShape;

        /**
         * Creates a new clipping area.
         * @param mask The shape used to define the clipping area.
         */
        public constructor( mask: IShape ) {
            let internalMask = new PIXI.Graphics();
            super( internalMask );

            this._internalMask = internalMask;
            this.mask = mask;

            // Clipping objects need to apply special handling to properly recover from a lost context
            const renderer: any = RenderManager.getRenderer();
            if ( renderer instanceof PixiRenderer ) {
                renderer.subscribeToContextChanged( this, this.onContextChanged.bind( this ) );
            }
        }

        /**
         * Returns the underlying display object used by the adapterized renderer.
         */
        public get internalData(): any {
            return this._internalMask;
        }

        /**
         * Destroys the clipping area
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
                this.mask = undefined;

                // _internalMask is made in the constructor
                if ( this._internalMask !== undefined ) {
                    this._internalMask.destroy();
                    this._internalMask = undefined;
                }

                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "Unhandled exception destroying clippingArea " + e );
            }
        }

        /**
         * Sets the clipping object for this object using the IClippingObject provided.
         * @param value The clip object to set to.
         */
        public setClippingObject( value: IClippingObject ): void {
            this._clippingObject = value;
        }

        /**
         * Gets the clipping object for this object using the IClippingObject provided.
         */
        public getClippingObject(): IClippingObject {
            return this._clippingObject;
        }

        /**
         *  Returns the maskused for clipping
         */
        public get mask(): IShape {
            return this._mask;
        }

        /**
         * Sets the mask to do the clipping
         * @param value: the mask to be used
         */
        public set mask( value: IShape ) {

            this._mask = value;

            this._internalMask.clear();
            if ( Utilities.exists( this._mask ) && !( this._mask instanceof SpriteMask ) && !( this._mask instanceof SpriteMaskHitArea ) ) {
                this._internalMask.beginFill( 0, 0 );

                if ( this._mask instanceof Circle || this._mask instanceof CircleHitArea ) {
                    let cs = this._mask as Circle;
                    this._internalMask.drawCircle( cs.position.x, cs.position.y, cs.radius );
                } else if ( this._mask instanceof Ellipse || this._mask instanceof EllipseHitArea ) {
                    let cs = this._mask as Ellipse;
                    this._internalMask.drawEllipse( cs.position.x, cs.position.y, cs.size.x, cs.size.y );
                } else if ( this._mask instanceof Rectangle || this._mask instanceof RectangleHitArea ) {
                    let cs = this._mask as Rectangle;
                    this._internalMask.drawRect( cs.position.x, cs.position.y, cs.size.x, cs.size.y );
                } else if ( this._mask instanceof RoundedRectangle || this._mask instanceof RoundedRectangleHitArea ) {
                    let cs = this._mask as RoundedRectangle;
                    this._internalMask.drawRoundedRect( cs.position.x, cs.position.y, cs.size.x, cs.size.y, cs.cornerRadius );
                } else if ( this._mask instanceof Polygon || this._mask instanceof PolygonHitArea ) {
                    let cs = this._mask as Polygon;
                    this._internalMask.drawPolygon( Zen.PixiUtilities.vector3ToPixiPoints( cs.points ) as PIXI.Point[] );
                }

                this._internalMask.endFill();
            }
        }

        /**
         * Special, Pixi-specific handling to propertly recover from a context restore.  This method is tightly coupled
         * to the Pixi internals, but there is no reasonable way around that.  Clipping object internals do not recover
         * properly due to internal caching.
         * @param renderer The PixiRenderer instance which encountered a context change.
         */
        private onContextChanged( renderer: PixiRenderer ): void {
            const uid = renderer.uniqueId;
            if ( !isNaN( uid ) ) {

                // This relies on the any type of _internal since _webGL is not exposed
                // This is a total hack to work around a Pixi v4 bug and release caching of the previous context
                delete this._internal._webGL[uid];
            }
        }
    }
}