/// <reference path="../shapes2D/rectangle.ts" />

module Zen {

    /**
     * A hit area defined by the confines of a rectangle
     */
    export class RectangleHitArea extends Rectangle implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {
            if ( x < this.position.x || y < this.position.y || x > ( this.position.x + this.size.x ) || y > ( this.position.y + this.size.y ) ) {
                return false;
            }
            return true;
        }
    }
}
