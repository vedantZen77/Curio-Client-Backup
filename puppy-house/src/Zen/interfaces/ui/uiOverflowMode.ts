module Zen {

    /**
     * Enumerations that represent overflow mode for UI Controls.
     */
    export enum UIOverflowMode {

        /**
         * Shows all child elements when overflow has occurred, without hiding or clipping any elements.
         */
        SHOW = "show",

        /**
         * Clips any overflown child elements.
         */
        CLIP = "clip",

        /**
         * Will always display a scrollbar.
         */
        SCROLL = "scroll",

        /**
         * Will display a scrollbar when child elements have overflown.
         */
        AUTO = "auto",

        /**
         * Allows for scrolling, but hides scrollbars.
         */
        SCROLL_NO_BARS = "scrollNoBars",

        /**
         * Will expand the container when child elements have overflown.
         */
        EXPAND = "expand"
    }
}