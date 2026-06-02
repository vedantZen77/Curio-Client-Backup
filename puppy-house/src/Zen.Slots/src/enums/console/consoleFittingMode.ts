module Zen.Console {

    /**
     * Enumerations that describe how content within the UI should be fitted.
     */
    export enum ConsoleFittingMode {

        /**
         * No fitting.
         */
        NONE = "none",

        /**
         * Full fitting, will extend the entire bounds of the UI.
         */
        FULL = "full",

        /**
         * Bottom fitting, will *always* fit to the bottom edge of the screen, even on iOS devices.
         */
        BOTTOM = "bottom",

        /**
         * Fits to the boundary of the UI content container.
         */
        CONTENT = "content",

        /**
         * Fits to the boundary of the UI content container and the menu (content will overlap the menu).
         */
        MENU = "menu",
    }

}