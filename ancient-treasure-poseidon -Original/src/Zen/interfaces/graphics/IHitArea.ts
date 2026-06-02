module Zen {

    /**
     * Interface for hit area objects defined by shapes
     */
    export interface IHitArea extends IShape {

        /**
         * Tests whether a given point is contained within the shape of the hit area
         *
         * @param x the x coordinate of the point
         * @param y the y coordinate of the point
         * @returns true if the point is inside the shape, false if not
         */
        contains( x: number, y: number ): boolean;
    }
}