module Zen {

    /**
     * Graphic drawing implementation class.
     */
    export class PixiGraphicsObject extends BaseDisplayObject implements IGraphicsObject {

        private _pixiGraphics: PIXI.Graphics;

        public constructor() {

            // We call new here, so we own the object, but a reference is being sent to the baseclass
            let pixiGraphics = new PIXI.Graphics();
            super( pixiGraphics );
            this._pixiGraphics = pixiGraphics;

            // Graphics objects need to apply special handling to properly recover from a lost context
            const renderer: any = RenderManager.getRenderer();
            if ( renderer instanceof PixiRenderer ) {
                renderer.subscribeToContextChanged( this, this.onContextChanged.bind( this ) );
            }
        }

        /**
         * Destroys the graphics object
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

                // Since we called new, we should be the one to destroy
                if ( this._pixiGraphics !== undefined ) {
                    this._pixiGraphics.destroy( true );
                    this._pixiGraphics = undefined;
                }

                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "Unhandled exception destroying graphicsObject " + e );
            }
        }

        //#region IGraphicsObject

        /**
         * fill alpha
         */
        public get fillAlpha(): number {
            return this._pixiGraphics.fillAlpha;
        }
        /**
         * fill alpha
         */
        public set fillAlpha( value: number ) {
            this._pixiGraphics.fillAlpha = value;
        }

        /**
         * line width
         */
        public get lineWidth(): number {
            return this._pixiGraphics.lineWidth;
        }
        /**
         * line width
         */
        public set lineWidth( value: number ) {
            this._pixiGraphics.lineWidth = value;
        }

        /**
         * line color
         */
        public get lineColor(): number {
            return this._pixiGraphics.lineColor;
        }
        /**
         * line color
         */
        public set lineColor( value: number ) {
            this._pixiGraphics.lineColor = value;
        }

        /**
         * tint mode
         */
        public get tint(): number {
            return this._pixiGraphics.tint;
        }
        /**
         * tint
         */
        public set tint( value: number ) {
            this._pixiGraphics.tint = value;
        }

        /**
         * blend mode
         */
        public get blendMode(): number {
            return this._pixiGraphics.blendMode;
        }
        /**
         * blend mode
         */
        public set blendMode( value: number ) {
            this._pixiGraphics.blendMode = value;
        }

        /**
         * line style
         * @param lineWidth width
         * @param color color
         * @param alpha alpha
         */
        public lineStyle( lineWidth?: number, color?: number, alpha?: number ) {
            if ( lineWidth ) {
                this.lineWidth = lineWidth;
            }
            if ( color ) {
                this.lineColor = color;
            }
            if ( alpha ) {
                this.alpha = alpha;
            }
        }

        /**
         * move to
         * @param x coordinate
         * @param y coordinate
         */
        public moveTo( x: number, y: number ) {
            this._pixiGraphics.moveTo( x, y );
        }

        /**
         * line to
         * @param x coordinate
         * @param y coordinate
         */
        public lineTo( x: number, y: number ) {
            this._pixiGraphics.lineTo( x, y );
        }

        /**
         * Specifies a simple one-color fill that subsequent calls to other Graphics methods
         * (such as lineTo() or drawCircle()) use when drawing.
         * @param color - Color to use for fill
         * @param alpha - Alpha to use for fill
         */
        public beginFill( color: number, alpha?: number ) {
            this._pixiGraphics.beginFill( color, alpha );
        }

        /**
         * Applies a fill to the lines and shapes that were added since the last call to the beginFill() method.
         */
        public endFill() {
            this._pixiGraphics.endFill();
        }

        /**
         * Draws a circle.
         * @param x - The X coordinate of the center of the circle
         * @param y - The Y coordinate of the center of the circle
         * @param radius - The radius of the circle
         */
        public drawCircle( x: number, y: number, radius: number ) {
            this._pixiGraphics.drawCircle( x, y, radius );
        }

        /**
         * Draws an ellipse.
         * @param x  - The X coordinate of the center of the ellipse
         * @param y - The Y coordinate of the center of the ellipse
         * @param width - The half width of the ellipse
         * @param height - The half height of the ellipse
         */
        public drawEllipse( x: number, y: number, width: number, height: number ) {
            this._pixiGraphics.drawEllipse( x, y, width, height );
        }

        /**
         * Draws a rectangle
         * @param x - The X coord of the top-left of the rectangle
         * @param y - The Y coord of the top-left of the rectangle
         * @param width - The width of the rectangle
         * @param height - The height of the rectangle
         */
        public drawRect( x: number, y: number, width: number, height: number ) {
            this._pixiGraphics.drawRect( x, y, width, height );
        }

        /**
         * Draws a rounded rectangle
         * @param x - The X coord of the top-left of the rectangle
         * @param y - The Y coord of the top-left of the rectangle
         * @param width - The width of the rectangle
         * @param height - The height of the rectangle
         * @param radius - Radius of the rectangle corners
         */
        public drawRoundedRect( x: number, y: number, width: number, height: number, radius: number ) {
            this._pixiGraphics.drawRoundedRect( x, y, width, height, radius );
        }

        /**
         * Draws a polygon
         * @param points - The points used to construct the polygon.
         */
        public drawPolygon( points: number[] ) {
            this._pixiGraphics.drawPolygon( points );
        }

        /**
         * Clears the graphics object
         */
        public clear() {
            this._pixiGraphics.clear();
        }

        /**
         *  Returns the anchor for the graphics object
         */
        public get anchor(): Zen.Vector3 {
            return new Zen.Vector3( this._pixiGraphics.pivot.x, this._pixiGraphics.pivot.y, 0 );
        }

        /**
         * Sets the anchor point for the polygon
         * @param value - The anchor point for the polygon
         */
        public set anchor( value: Zen.Vector3 ) {
            this._pixiGraphics.pivot.x = value.x;
            this._pixiGraphics.pivot.y = value.y;
        }

        /**
         * Returns the graphics object
         */
        public get internalData(): object {
            return this._pixiGraphics;
        }

        /**
         * Special, Pixi-specific handling to propertly recover from a context restore.  This method is tightly coupled
         * to the Pixi internals, but there is no reasonable way around that.  Graphics object internals do not recover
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