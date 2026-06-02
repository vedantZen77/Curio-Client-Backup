/// <reference path="../shapes2D/roundedRectangle.ts" />

module Zen {

    /**
     * A hit area defined by a rectangle with rounded corners
     */
    export class RoundedRectangleHitArea extends RoundedRectangle implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {

            // the easy case is if it's outside the rectangle without rounded corners then that won't change
            if ( x < this.position.x || y < this.position.y || x > ( this.position.x + this.size.x ) || y > ( this.position.y + this.size.y ) ) {
                return false;
            }

            // if it's inside the rectangle, then check whether it's inside the rounding of the corners
            // upper left
            let circleX = this.position.x + this.cornerRadius;
            let circleY = this.position.y + this.cornerRadius;
            if ( x >= this.position.x && x < circleX && y >= this.position.y && y < circleY ) {
                let length = ( x - circleX ) * ( x - circleX ) + ( y - circleY ) * ( y - circleY );
                if ( length > ( this.cornerRadius * this.cornerRadius ) ) {
                    return false;
                }
            }

            // lower left
            circleY = this.position.y + this.size.y - this.cornerRadius;
            if ( x >= this.position.x && x < circleX && y <= ( this.position.y + this.size.y ) && y > circleY ) {
                let length = ( x - circleX ) * ( x - circleX ) + ( y - circleY ) * ( y - circleY );
                if ( length > ( this.cornerRadius * this.cornerRadius ) ) {
                    return false;
                }
            }

            // lower right
            circleX = this.position.x + this.size.x - this.cornerRadius;
            if ( x <= ( this.position.x + this.size.x ) && x > circleX && y <= ( this.position.y + this.size.y ) && y > circleY ) {
                let length = ( x - circleX ) * ( x - circleX ) + ( y - circleY ) * ( y - circleY );
                if ( length > ( this.cornerRadius * this.cornerRadius ) ) {
                    return false;
                }
            }

            // upper right
            circleY = this.position.y + this.cornerRadius;
            if ( x <= ( this.position.x + this.size.x ) && x > circleX && y >= this.position.y && y < circleY ) {
                let length = ( x - circleX ) * ( x - circleX ) + ( y - circleY ) * ( y - circleY );
                if ( length > ( this.cornerRadius * this.cornerRadius ) ) {
                    return false;
                }
            }

            // if it's inside the regular rectangle and not in the corner cut outs, then it's inside the rounded rectangle
            return true;
        }
    }
}
