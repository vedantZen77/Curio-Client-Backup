module Zen {
    /**
     * Interface describing a bounding area in 2 dimensional local space.
     */
    export interface IDisplayBounds {

        /**
         * The bounding position in 2 dimensional space.
         */
        position: Zen.Vector2;

        /**
         * The bounding width and height in 2 dimensional space.
         */
        size: Zen.Vector2;
    }
}