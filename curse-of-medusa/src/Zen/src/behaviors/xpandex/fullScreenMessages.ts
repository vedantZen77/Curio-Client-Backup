module Zen {

    /**
     * Messages for fullscreen functionality. Generally sent by a third party (such as V), but
     * used internally by certain behaviors, such as Xpandex
     */
    export enum FullscreenMessage {

        /**
         * Message sent when fullscreenis entered by a third party (such as V)
         */
        ENTERED = "FullScreen.Entered",

        /**
         * Message sent when fullscreen is exited by a third party (such as V)
         */
        EXITED = "FullScreen.Exited",

        /**
         * Message sent when a fullscreen overlay is presented by a third party (such as V)
         */
        OVERLAY_SHOWN = "FullScreen.OverlayShown",

        /**
         * Message sent when a fullscreen overlay is removed by a third party (such as V)
         */
        OVERLAY_REMOVED = "FullScreen.OverlayRemoved",
    }
}