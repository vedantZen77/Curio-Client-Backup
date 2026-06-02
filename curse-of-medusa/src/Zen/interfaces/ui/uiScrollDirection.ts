module Zen {

    /**
     * Locks in the use of horizontal, or vertical, for use with configs
     * Maps to x and y for use with Vector2s
     */
    export enum ScrollDirection {

        /**
         * The scrolling runs left-rigt, along the x-axis. Explicitly lowercase enumeration.
         */
        // tslint:disable-next-line: naming-convention
        horizontal = "x",

        /**
         * The scrolling runs top-bottom, along the y-axis. Explicitly lowercase enumeration.
         */
        // tslint:disable-next-line: naming-convention
        vertical = "y",
    }
}