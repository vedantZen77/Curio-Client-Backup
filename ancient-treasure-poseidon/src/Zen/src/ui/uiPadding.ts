module Zen {

    /**
     * A UIPadding is a basic data structure that represents a box with 4 edges, intended
     * to represent the padding on a UIControl.
     */
    export class UIPadding extends UIMargin {

        /**
         * Creates a new instance of a UIPadding object.
         * @param top       Distance from top edge.
         * @param right     Distance from bottom edge.
         * @param bottom    Distance from right edge.
         * @param left      Distance from left edge.
         */
        public constructor( top: number, right: number, bottom: number, left: number ) {
            super( top, right, bottom, left );
        }

        /**
         * Returns a new padding with all zero values.
         * @returns A new padding with all zero values.
         */
        public static get zero(): UIPadding {
            return new UIPadding( 0, 0, 0, 0 );
        }
    }
}