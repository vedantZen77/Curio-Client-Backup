module Zen {

    /**
     * Code mapping for changes in specific vector values. Used in callbacks for vector event listeners to determine changed fields.
     */
    export enum VectorValueChangeCode {

        /**
         * Value change code for the x axis
         */
        CHANGE_X = 0,

        /**
         * Value change code for the y axis
         */
        CHANGE_Y,

        /**
         * Value change code for all axes
         */
        CHANGE_Z,

        /**
         * Value change code for all axes
         */
        CHANGE_ALL,
    }
}