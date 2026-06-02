module Zen.Console {

    /**
     * Messages used by the escape dialog stack manager.
     */
    export enum EscapeDialogStackMessages {

        /**
         * Pushes a dialog descriptor onto the escape stack.
         */
        PUSH = "Console.EscapeDialogStack.PUSH",

        /**
         * Removes a dialog descriptor from the escape stack.
         */
        REMOVE = "Console.EscapeDialogStack.REMOVE",

        /**
         * Clears all entries from the escape stack.
         */
        CLEAR = "Console.EscapeDialogStack.CLEAR",

        /**
         * Requests the top-most dialog on the stack to close.
         */
        CLOSE_TOP = "Console.EscapeDialogStack.CLOSE_TOP"
    }
}



