module Zen {

    /**
     * Provides constants when handling user interactions and interaction events.
     */
    export class InteractionConsts {

        /**
         * Fired when a pointer device button (usually a mouse left-button) is pressed and released on the display 
         * object.
         */
        public static readonly CLICK: string = "click";

        /**
         * Fired when a pointer device button (usually a mouse left-button) is pressed on the display object.
         */
        public static readonly MOUSE_DOWN: string = "mousedown";

        /**
         * Fired when a pointer device button (usually a mouse left-button) is released outside the display object 
         * that initially registered a mousedown.
         */
        public static readonly MOUSE_MOVE: string = "mousemove";

        /**
         * Fired when a pointer device (usually a mouse) is moved off the display object
         */
        public static readonly MOUSE_OUT: string = "mouseout";

        /**
         * Fired when a pointer device (usually a mouse) is moved onto the display object
         */
        public static readonly MOUSE_OVER: string = "mouseover";

        /**
         * Fired when a pointer device button (usually a mouse left-button) is released over the display object.
         */
        public static readonly MOUSE_UP: string = "mouseup";

        /**
         * Fired when a mouse button (usually a mouse left-button) is pressed and released on the display object.
         */
        public static readonly MOUSE_CLICK: string = "mouseclick";

        /**
         * Fired when a pointer device button (usually a mouse left-button) is released outside the display object 
         * that initially registered a mousedown.
         */
        public static readonly MOUSE_UP_OUTSIDE: string = "mouseupoutside";

        /**
         * Fired when a pointer device secondary button (usually a mouse right-button) is pressed and released on the 
         * display object.
         */
        public static readonly RIGHT_CLICK: string = "rightclick";

        /**
         * Fired when a pointer device secondary button (usually a mouse right-button) is pressed on the display 
         * object.
         */
        public static readonly RIGHT_DOWN: string = "rightdown";

        /**
         * Fired when a pointer device secondary button (usually a mouse right-button) is released over the display 
         * object.
         */
        public static readonly RIGHT_UP: string = "rightup";

        /**
         * Fired when a pointer device secondary button (usually a mouse right-button) is released outside the display 
         * object that initially registered a rightdown.
         */
        public static readonly RIGHT_UP_OUTSIDE: string = "rightupoutside";

        /**
         * Fired when a touch point is placed and removed from the display object.
         */
        public static readonly TAP: string = "tap";

        /**
         * Fired when a touch point is removed from the display object.
         */
        public static readonly TOUCH_END: string = "touchend";

        /**
         * Fired when a touch point is removed outside of the display object that initially registered a touchstart.
         */
        public static readonly TOUCH_END_OUTSIDE: string = "touchendoutside";

        /**
         * Fired when a touch point is moved along the display object.
         */
        public static readonly TOUCH_MOVE: string = "touchmove";

        /**
         * Fired when a touch point is placed on the display object.
         */
        public static readonly TOUCH_START: string = "touchstart";

        /**
         * The event occurs when the media has reach the end, for example Video.
         */
        public static readonly ENDED: string = "ended";

        /**
         * Triggered when a generic pointer is pressed on the display object
         */
        public static readonly POINTER_DOWN: string = "pointerdown";

        /**
         * Triggered when a generic pointer is released on the display object
         */
         public static readonly POINTER_UP: string = "pointerup";

         /**
          * Triggered when a generic pointer is released outside the display object
          */
         public static readonly POINTER_UP_OUTSIDE: string = "pointerupoutside";
    }
}