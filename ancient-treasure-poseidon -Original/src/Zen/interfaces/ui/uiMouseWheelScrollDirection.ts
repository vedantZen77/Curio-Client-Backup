module Zen {

    /**
     * Maps common values to mouseWheel event parameters
     */
    export enum MouseWheelScrollDirection {

        /**
         * The scrolling runs left-rigt, along the x-axis. Explicitly lowercase.
         */
        // tslint:disable-next-line: naming-convention
        horizontal = "deltaX",

        /**
         * The scrolling runs top-bottom, along the y-axis. Explicitly lowercase.
         */
        // tslint:disable-next-line: naming-convention
        vertical = "deltaY",
    }
}