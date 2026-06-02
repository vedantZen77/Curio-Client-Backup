module Zen {

    /**
     * Message code constants used internally by Zen
     * TODO: This needs to be split up.
     */
    export enum SystemMessage {

        /** Orientation change */
        ORIENTATION_CHANGE = "OrientationChange",

        /** Window Size Changed */
        WINDOW_SIZE_CHANGED = "WindowSizeChanged",

        /** Window Offsets Changed */
        WINDOW_OFFSET_CHANGED = "WindowOffsetChanged",

        /** Window Focus */
        WINDOW_FOCUS = "WindowFocus",

        /** Window Blur */
        WINDOW_BLUR = "WindowBlur",

        /** Window Orientation Changed */
        WINDOW_ORIENTATION_CHANGED = "WindowOrientationChanged",

        /** Window Mouse Down */
        WINDOW_MOUSE_DOWN = "WindowMouseDown",

        /** Window Mouse Up */
        WINDOW_MOUSE_UP = "WindowMouseUp",

        /** Window Mouse Out */
        WINDOW_MOUSE_OUT = "WindowMouseOut",

        /** Window Pause */
        WINDOW_PAUSE = "WindowPause",

        /** Window Resume */
        WINDOW_RESUME = "WindowResume",

        /** Key Press */
        KEY_PRESS = "KeyPress",

        /** Key Down */
        KEY_DOWN = "KeyDown",

        /** Key Up */
        KEY_UP = "KeyUp",

        /** Canvas Reposition */
        CANVAS_REPOSITION = "CanvasReposition",

        /** Canvas Reposition UI */
        CANVAS_REPOSITION_UI = "CanvasRepositionUI",

        /** Mouse Wheel */
        MOUSE_WHEEL = "MouseWheel",
    }
}