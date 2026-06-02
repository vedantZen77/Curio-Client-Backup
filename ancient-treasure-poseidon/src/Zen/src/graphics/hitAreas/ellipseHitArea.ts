/// <reference path="../shapes2D/ellipse.ts" />

module Zen {

    /**
     * A hit area defined by an ellipse
     */
    export class EllipseHitArea extends Ellipse implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {
            let adjX = ( ( x - this.position.x ) * ( x - this.position.x ) ) / ( this.size.x * this.size.x );
            let adjY = ( ( y - this.position.y ) * ( y - this.position.y ) ) / ( this.size.y * this.size.y );
            return ( ( adjX + adjY ) <= 1 );
        }
    }
}
