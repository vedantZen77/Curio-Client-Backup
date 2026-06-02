module Zen {

    /**
     * Enumerations that describe when (how quickly) a message is to be sent
     */
    export enum MessagePostType {

        /**
         * Sends on a delay of at least one frame, whenever the system is ready and not too bogged down.
         */
        POST = "post",

        /**
         * Sends instantly regardless of how many other messages are being sent at the same time
         */
        POST_PRIORITY = "postPriority"
    }

}