module Zen {

    /**
     * Anything with an updateScroll function, used by things that are part of a scrollGroup
     */
    export interface IUIScrollable {

        /**
         * A function that accepts a % location to scroll to for x and y
         * positionPercent {Vector2} - the x and/or y position to shift to as a % of total
         * possible movement
         */
        updateScroll( positionPercent: Vector2 ): void;
    }
}
