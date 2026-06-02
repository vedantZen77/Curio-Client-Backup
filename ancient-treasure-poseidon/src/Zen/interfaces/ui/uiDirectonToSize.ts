module Zen {

    /**
     * Locks in the use of horizontal, or vertical, for use with configs
     * Maps to width and height.
     */
    export enum DirectionToSizeMeasurement {

        /**
         * The horizontal is measured with width. Explicitly a lowercase enumeration.
         */
        // tslint:disable-next-line: naming-convention
        horizontal = "width",

        /**
         * The vertical is measured with height. Explicitly a lowercase enumeration.
         */
        // tslint:disable-next-line: naming-convention
        vertical = "height",
    }
}