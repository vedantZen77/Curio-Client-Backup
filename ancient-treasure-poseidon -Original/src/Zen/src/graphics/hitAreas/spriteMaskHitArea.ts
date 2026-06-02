/// <reference path="../shapes2D/spriteMask.ts" />

module Zen {

    /**
     * A hit area defined by a sprite mask
     */
    export class SpriteMaskHitArea extends SpriteMask implements IHitArea {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         * 
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        public contains( x: number, y: number ): boolean {

            // TODO
            throw new Error( "SpriteMaskHitArea.contains hasn't been implemented yet!" );
        }
    }
}
