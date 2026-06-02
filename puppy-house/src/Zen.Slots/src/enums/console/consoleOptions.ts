module Zen.Console {

    /**
     * Console enumerations.
     */
    export enum ConsoleOptions {

        /**
         * The active panel, if any.
         */
        ACTIVE_PANEL = "Console:ActivePanel",

        /**
         * The current console mode.
         */
        CURRENT_MODE = "Console:CurrentMode",

        /**
         * Is the console currently displaying the menu
         */
        IS_SHOWING_MENU = "Console:IsShowingMenu",

        /**
         * Is the pay table currently open
         */
        PAYTABLE_OPEN = "Console:PayTableOpen",

        /**
         * By what means was a spin activated: click, tap, space bar, etc...
         * 
         * Currently only used by "space to spin". Should eventually be used by reel tap, but that's up to the game.
         */
        SPIN_ACTIVATION_METHOD = "Console:SpinActivationMethod",

        /**
         * Returns TRUE if "space to spin" is an available option
         * *NOTE*: This does NOT mean whether it's turned on or off; it means whether the user is even allowed to set it.
         * @type {boolean}
         */
        SPACE_TO_SPIN_AVAILABLE = "Console:SpaceToSpinAvailable",

        /**
         * Returns the current device orientation, as returned by device capabilities. READ-ONLY!
         * Either "portrait", "landscape", "desktop" or "unknown"
         * @type {Zen.Orientation | string}
         */
        CURRENT_ORIENTATION = "Console:Orientation",
    }
}