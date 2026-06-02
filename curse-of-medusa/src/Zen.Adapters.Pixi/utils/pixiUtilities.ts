module Zen {

    /**
     * A collection of utility methods for use with Pixi integration.
     */
    export class PixiUtilities {

        /**
         * Converts a hit area to a pixi shape to be used by the pixi adapter library.
         * @param value The hit area to be converted.
         * @returns The converted pixi shape.
         */
        public static hitAreaToPixiShape( value: IHitArea ): any {
            if ( value !== undefined ) {
                if ( value instanceof CircleHitArea ) {
                    let circleShape = value as CircleHitArea;
                    return new PIXI.Circle( circleShape.position.x, circleShape.position.y, circleShape.radius );
                } else if ( value instanceof EllipseHitArea ) {
                    let ellipseShape = value as EllipseHitArea;
                    return new PIXI.Ellipse( ellipseShape.position.x, ellipseShape.position.y, ellipseShape.size.x, ellipseShape.size.y );
                } else if ( value instanceof RectangleHitArea ) {
                    let rectangleShape = value as RectangleHitArea;
                    return new PIXI.Rectangle( rectangleShape.position.x, rectangleShape.position.y, rectangleShape.size.x, rectangleShape.size.y );
                } else if ( value instanceof RoundedRectangleHitArea ) {
                    let roundedRectangleShape = value as RoundedRectangleHitArea;
                    return new PIXI.RoundedRectangle( roundedRectangleShape.position.x, roundedRectangleShape.position.y,
                        roundedRectangleShape.size.x, roundedRectangleShape.size.y, roundedRectangleShape.cornerRadius );
                } else if ( value instanceof PolygonHitArea ) {
                    return new PIXI.Polygon( PixiUtilities.vector3ToPixiPoints( ( value as PolygonHitArea ).points ) );
                }
            }

            zenDiagnostics.warn( "PixiUtilities::HitAreaToPixiShape() - Unable to convert hit area to PIXI shape: ", value );
            return undefined;
        }

        /**
         * Converts a Zen shape to a pixi shape to be used by the pixi adapter library.
         * @param value The Zen shape to be converted.
         * @returns The converted pixi shape.
         */
        public static shapeToPixiShape( value: IShape ): any {
            if ( value !== undefined ) {
                if ( value instanceof Circle ) {
                    let circleShape = value as Circle;
                    return new PIXI.Circle( circleShape.position.x, circleShape.position.y, circleShape.radius );
                } else if ( value instanceof Ellipse ) {
                    let ellipseShape = value as Ellipse;
                    return new PIXI.Ellipse( ellipseShape.position.x, ellipseShape.position.y, ellipseShape.size.x, ellipseShape.size.y );
                } else if ( value instanceof Rectangle ) {
                    let rectangleShape = value as Rectangle;
                    return new PIXI.Rectangle( rectangleShape.position.x, rectangleShape.position.y, rectangleShape.size.x, rectangleShape.size.y );
                } else if ( value instanceof RoundedRectangle ) {
                    let roundedRectangleShape = value as RoundedRectangle;
                    return new PIXI.RoundedRectangle( roundedRectangleShape.position.x, roundedRectangleShape.position.y,
                        roundedRectangleShape.size.x, roundedRectangleShape.size.y, roundedRectangleShape.cornerRadius );
                } else if ( value instanceof Polygon ) {
                    return new PIXI.Polygon( PixiUtilities.vector3ToPixiPoints( ( value as Polygon ).points ) );
                }
            }

            zenDiagnostics.warn( "PixiUtilities::HitAreaToPixiShape() - Unable to convert shape to PIXI shape: ", value );
            return undefined;
        }

        /**
         * Converts a collection of Vector3s to a collection of PIXI.Points.
         * @param vectors The collection of vectors to extract the PIXI.Points from.
         * @returns The PIXI.Points created from the provided vectors.
         */
        public static vector3ToPixiPoints( vectors: Zen.Vector3[] ): any {
            let pixiPoints: PIXI.Point[] = [];
            for ( const vector of vectors ) {
                pixiPoints.push( new PIXI.Point( vector.x, vector.y ) );
            }

            return pixiPoints;
        }
    }
}