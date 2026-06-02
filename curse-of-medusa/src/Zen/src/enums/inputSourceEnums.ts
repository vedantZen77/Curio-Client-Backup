module Zen {

    /**
     * Enumerations that describe what user input source triggered a function in an object such as a UIControl
     */
    export enum InputSource {

        /**
         * The source of input triggering this function is the mouse/touch (combined for now)
         */
        MOUSE_TOUCH = "mouseTouch",

        /**
         * The source of input triggering this function is the keyboard
         */
        KEYBOARD = "keyboard",
    }
}