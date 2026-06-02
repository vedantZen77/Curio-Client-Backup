module Zen {

    /**
     * Enumerations that represent which direction should take priority when laying controls
     * out with a flow mode.
     */
    export enum UIFlowPriority {

        /**
         * UI elements will flow horizontally (left to right)
         */
        HORIZONTAL = "horizontal",

        /**
         * UI elements will flow vertically (top to bottom)
         */
        VERTICAL = "vertical"
    }
}