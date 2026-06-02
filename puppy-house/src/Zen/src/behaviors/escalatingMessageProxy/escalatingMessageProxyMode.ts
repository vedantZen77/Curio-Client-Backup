module Zen {

    /**
     * Enumeration that defines how the EscapatingMessageProxyBehavior functions when it exceeds
     * the length of its message list
     */
    export enum EscalatingMessageProxyMode {

        /**
         * Do not send anything after the last message
         */
        SILENT = "silent",

        /**
         * Repeat the last message every time the message is received
         */
        REPEAT_LAST = "repeatLast",

        /**
         * Reset the pointer to the start of the list
         */
        LOOP = "loop",
    }
}
