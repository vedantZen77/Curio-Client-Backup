module Zen {

    /**
     * A UIMargin is a basic data structure that represents a box with 4 edges, intended
     * to represent the margin of a UIControl.
     */
    export class UIMargin {

        /**
         * The relative distance from the top edge.
         */
        public top: number = 0;

        /**
         * The relative distance from the right edge.
         */
        public right: number = 0;

        /**
         * The relative distance from the bottom edge.
         */
        public bottom: number = 0;

        /**
         * The relative distance from the left edge.
         */
        public left: number = 0;

        /**
         * Creates a new instance of a UIMargin object.
         * @param top       Distance from top edge. Default: 0
         * @param right     Distance from bottom edge. Default: 0
         * @param bottom    Distance from right edge. Default: 0
         * @param left      Distance from left edge. Default: 0
         */
        public constructor( top: number = 0, right: number = 0, bottom: number = 0, left: number = 0 ) {
            this.top = top;
            this.right = right;
            this.bottom = bottom;
            this.left = left;
        }

        /**
         * Returns a new margin with all zero values.
         * @returns A new margin with all zero values.
         */
        public static get zero(): UIMargin {
            return new UIMargin( 0, 0, 0, 0 );
        }
    }
}