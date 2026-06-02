/// <reference path="../shapes2D/circle.ts" />

module Zen {

    /**
     * A hit area defined by a circle
     */
    export class CircleHitArea extends Circle implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {
            let length = ( x - this.position.x ) * ( x - this.position.x ) + ( y - this.position.y ) * ( y - this.position.y );
            return ( length <= ( this.radius * this.radius ) );
        }
    }
}
