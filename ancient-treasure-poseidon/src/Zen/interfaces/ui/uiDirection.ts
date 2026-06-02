module Zen {

    /**
     * Ensures only horizontal and vertical can be input into some configs
     */
    export enum Direction {

        /**
         * This runs runs left-rigt, along the x-axis. Explicitly set to be a lowercase
         * enumeration because of configuration option.
         */
        // tslint:disable-next-line: naming-convention
        horizontal = "horizontal",

        /**
         * This runs top-bottom, along the y-axis. Explicitly set to be a lowercase
         * enumeration because of configuration option.
         */
        // tslint:disable-next-line: naming-convention
        vertical = "vertical",

    }
}