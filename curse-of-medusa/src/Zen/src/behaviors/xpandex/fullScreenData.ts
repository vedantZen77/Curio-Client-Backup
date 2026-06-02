module Zen {

    /**
     * DataManager keys for fullscreen functionality. Generally set by a third party (such as V), but
     * used internally by certain behaviors, such as Xpandex
     */
    export enum FullscreenData {

        /**
         * Returns TRUE if the fullscreen overlay is visible
         * @type {boolean}
         */
        OVERLAY_VISIBLE = "FullScreen.OverlayVisible",

        /**
         * Returns TRUE if the device is in fullscreen mode (may not be reliable)
         * @type {boolean}
         */
        ACTIVE = "FullScreen.Active",
    }
}