/// <reference path="../shapes2D/polygon.ts" />

module Zen {

    /**
     * A hit area defined by a polygon
     */
    export class PolygonHitArea extends Polygon implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {

            // First check to make sure the point is within the extremes of the polygon
            // If it's not, then there's no point going further.
            let minX = this.points[0].x;
            let maxX = this.points[0].x;
            let minY = this.points[0].y;
            let maxY = this.points[0].y;
            for ( let i = 1; i < this.points.length; i++ ) {
                minX = Math.min( this.points[i].x, minX );
                maxX = Math.max( this.points[i].x, maxX );
                minY = Math.min( this.points[i].y, minY );
                maxY = Math.max( this.points[i].y, maxY );
            }

            if ( x < minX || x > maxX || y < minY || y > maxY ) {
                return false;
            }

            // If it is, then use the point in polygon algorithm
            let inside: boolean = false;
            let j: number = this.points.length - 1;

            for ( let i = 0; i < this.points.length; j = i++ ) {
                if (
                    ( ( this.points[i].y > y ) !== ( this.points[j].y > y ) ) &&
                    ( x < ( this.points[j].x - this.points[i].x ) * ( y - this.points[i].y )
                        / ( this.points[j].y - this.points[i].y ) + this.points[i].x )
                ) {
                    inside = !inside;
                }
            }

            return inside;
        }
    }
}
