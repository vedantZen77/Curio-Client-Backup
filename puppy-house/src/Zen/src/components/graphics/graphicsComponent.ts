module Zen {

    /**
     * Graphics drawing component used to draw basic shapes.
     */
    export class GraphicsComponent extends BaseComponent {

        private _graphicsObject: IGraphicsObject;
        private _shape: IShape;
        private _color: number;
        private _alpha: number = 1;

        /**
         * Creates a new graphics component.
         * @param config The configuration of this component.
         */
        public constructor( config: GraphicsComponentConfig ) {
            super( config );
            this._shape = config.shape;
            this._color = config.color === "random" ? Math.random() * 0xFFFFFF : config.color;
        }

        /**
         * Cleans up references held by this graphics object.
         */
        public destroy(): void {
            this._graphicsObject = undefined;
            this._shape = undefined;
            super.destroy();
        }

        /**
         * Returns the shape currently used in this graphics component.
         */
        public get shape(): IShape {
            return this._shape;
        }

        /**
         * Sets the shape that this graphics component should use.
         * This forces an immediate clear and redraw of the component.
         */
        public set shape( newShape: IShape ) {
            this._shape = newShape;
            this.clear();
            this.drawShape();
        }

        /**
         * Returns the color currently used in this graphics component.
         */
        public get color(): number {
            return this._color;
        }

        /**
         * Sets the color that this graphics component should use.
         * This forces an immediate clear and redraw of the component.
         */
        public set color( newColor: number ) {
            this._color = newColor;
            this.clear();
            this.drawShape();
        }

        /**
         * The normalized measure of opacity for this object. 0 means 100% transparent.
         * 1.0 means 100% opaque.
         * NOTE: Intentionally overriding the parent behavior of this getter, since the Pixi graphics object this uses has a competing alpha property,
         * which must be used instead to avoid double applying (squaring) the alpha value.
         */
        public get alpha(): number {
            return this._alpha;
        }

        /**
         * The normalized measure of opacity for this object. 0 means 100% transparent.
         * 1.0 means 100% opaque.
         * NOTE: Intentionally overriding the parent behavior of this setter, since the Pixi graphics object this uses has a competing alpha property, 
         * which must be used instead to avoid double applying (squaring) the alpha value.
         */
        public set alpha( value: number ) {
            this._displayObject.alpha = 1;
            this._alpha = value;
            this.clear();
            this.drawShape();
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            this._graphicsObject = RenderManager.createAdapterObject<IGraphicsObject>( AdapterObjectType.GRAPHICS_OBJECT );
            this.setDisplayObject( this._graphicsObject );

            super.load();

            // Grab the alpha configured to this component to transfer to the graphics object alpha, and keep the display object alpha at 1 
            // so it doesn't also try to handle alpha.
            this._alpha = this._displayObject.alpha;
            this._displayObject.alpha = 1;
            this.drawShape();
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._graphicsObject !== undefined ) {
                    this.gameObject.container.removeChild( this._graphicsObject );
                    this._graphicsObject.destroy();
                    this._graphicsObject = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): GraphicsComponent {
            let cloneObj = new GraphicsComponent( this._config as GraphicsComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Component width changed.
         */
        protected onWidthChanged(): void {
            // super.onWidthChanged();
            this.clear();
            this.drawShape();
        }

        /**
         * Component height changed.
         */
        protected onHeightChanged(): void {
            // super.onHeightChanged();
            this.clear();
            this.drawShape();
        }

        /**
         * Draws the current shape as determined by the shape type and current parameters.
         */
        protected drawShape(): void {
            this.beginFill( this._color, this._alpha );

            if ( this._shape instanceof Circle ) {
                let circle = this._shape as Circle;
                this.drawCircle( circle.position.x, circle.position.y, circle.radius );
            } else if ( this._shape instanceof Rectangle ) {
                let rect = this._shape as Rectangle;
                this.drawRect( rect.position.x, rect.position.y, rect.size.x, rect.size.y );
            } else if ( this._shape instanceof RoundedRectangle ) {
                let rect = this._shape as RoundedRectangle;
                this.drawRoundedRect( rect.position.x, rect.position.y, rect.size.x, rect.size.y, rect.cornerRadius );
            } else if ( this._shape instanceof Ellipse ) {
                let ellipse = this._shape as Ellipse;
                this.drawEllipse( ellipse.position.x, ellipse.position.y, ellipse.size.x, ellipse.size.y );
            } else if ( this._shape instanceof Polygon ) {
                let poly = this._shape as Polygon;

                // TODO: offset points by the provided x/y
                this.drawPolygon( poly.points );
            }

            this.endFill();
        }

        /**
         * Begin drawing solid shapes.
         * @param color - Fill color
         * @param alpha - Shape transparency
         */
        protected beginFill( color: number, alpha?: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method beginFill until scene is loaded" );
            }
            this._graphicsObject.beginFill( color, alpha );
        }

        /**
         * End drawing solid shapes.
         */
        protected endFill() {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method endFill until scene is loaded" );
            }
            this._graphicsObject.endFill();
        }

        /**
         * Move to a position.
         * @param x - X coordinate
         * @param y - Y coordinate
         */
        protected moveTo( x: number, y: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method moveTo until scene is loaded" );
            }
            this._graphicsObject.moveTo( x, y );
        }

        /**
         * Draws a line to a position.
         * @param x - X coordinate
         * @param y - Y coordinate
         */
        protected lineTo( x: number, y: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method lineTo until scene is loaded" );
            }
            this._graphicsObject.lineTo( x, y );
        }

        /**
         * Draws a circle shape.
         * @param x - Center x coordinate
         * @param y - Center y coordinate
         * @param radius - Circle radius
         */
        protected drawCircle( x: number, y: number, radius: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method drawCircle until scene is loaded" );
            }
            this._graphicsObject.drawCircle( x, y, radius );
        }

        /**
         * Draws an elliptical shape.
         * @param x - Center x coordinate
         * @param y - Center y coordinate
         * @param width - Ellipse width
         * @param height - Elippse height
         */
        protected drawEllipse( x: number, y: number, width: number, height: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method drawEllipse until scene is loaded" );
            }
            this._graphicsObject.drawEllipse( x, y, width, height );
        }

        /**
         * Draws a rectangle shape
         * @param x - Center x coordinate
         * @param y - Center y coordinate
         * @param width - Rectangle width
         * @param height - Rectangle height
         */
        protected drawRect( x: number, y: number, width: number, height: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method drawRect until scene is loaded" );
            }
            this._graphicsObject.drawRect( x, y, width, height );
        }

        /**
         * Draws a rounded rectangle shape
         * @param x - Center x coordinate
         * @param y - Center y coordinate
         * @param width - Rectangle width
         * @param height - Rectangle height
         * @param height - Rounded corner radius
         */
        protected drawRoundedRect( x: number, y: number, width: number, height: number, radius: number ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method drawRoundedRect until scene is loaded" );
            }
            this._graphicsObject.drawRoundedRect( x, y, width, height, radius );
        }

        /**
         * Draws a polygon.
         * @param points - Poly points
         */
        protected drawPolygon( points: Zen.Vector3[] ) {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method drawPolygon until scene is loaded" );
            }

            // NOTE: this expects 2D points, so get the x/ys and add to an array. This needs to be tested.
            let ptArray: number[] = [];
            for ( const point of points ) {
                ptArray.push( point.x );
                ptArray.push( point.y );
            }

            this._graphicsObject.drawPolygon( ptArray );
        }

        /**
         * Clear any previously drawn shapes.
         */
        protected clear() {
            if ( !this._graphicsObject ) {
                throw new Error( "Cannot use method clear until scene is loaded" );
            }
            this._graphicsObject.clear();
        }
    }
}