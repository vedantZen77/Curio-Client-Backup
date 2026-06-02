module Zen {

    /**
     * Provides utility methods for interacting with 2D graphics.
     */
    export class Graphics2DUtilities {

        /**
         * Checks whether a specific 2D point is within another specific 2D polygon.
         * @param point The point to check for polygon overlap.
         * @param poly The poly to check against.
         * @returns True if point is within poly.
         */
        public static pointInPolygon( point: Vector2, poly: Vector2[] ): boolean {

            // Generate values representing the containing bounding box of the polygon
            let minX: number = poly[0].x;
            let maxX: number = poly[0].x;
            let minY: number = poly[0].y;
            let maxY: number = poly[0].y;

            for ( let i = 1; i < poly.length; i++ ) {
                minX = Math.min( poly[i].x, minX );
                maxX = Math.max( poly[i].x, maxX );
                minY = Math.min( poly[i].y, minY );
                maxY = Math.max( poly[i].y, maxY );
            }

            // If the point has a failure with the overall poly bounding box, we KNOW it won't be within the poly itself
            if ( point.x < minX || point.x > maxX || point.y < minY || point.y > maxY ) {
                return false;
            }

            let inside: boolean = false;
            let j: number = poly.length - 1;

            for ( let i = 0; i < poly.length; j = i++ ) {
                if (
                    ( ( poly[i].y > point.y ) !== ( poly[j].y > point.y ) ) &&
                    ( point.x < ( poly[j].x - poly[i].x ) * ( point.y - poly[i].y ) / ( poly[j].y - poly[i].y ) + poly[i].x )
                ) {
                    inside = !inside;
                }
            }

            return inside;
        }
    }
}